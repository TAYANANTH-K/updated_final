import { Component, ElementRef, ViewChild, inject, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { IonButton, IonContent, IonHeader, IonTitle, IonToolbar, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonSelect, IonSelectOption, IonLabel, IonItem } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

// MediaPipe gesture recognition types
interface GestureCategory {
  categoryName: string;
  score: number;
}

interface GestureResult {
  landmarks?: any[];
  gestures?: GestureCategory[][];
}

// Gesture to text mapping
function mapGestureToText(gestureCategory: GestureCategory | undefined): string {
  const label = gestureCategory?.categoryName || '';
  const score = gestureCategory?.score ?? 0;
  if (score < 0.4) return '';
  
  const mapping: { [key: string]: string } = {
    Thumbs_Up: 'YES',
    ThumbsDown: 'NO',
    Thumbs_Down: 'NO',
    Open_Palm: 'HELLO',
    Closed_Fist: 'STOP',
    Fist: 'STOP',
    Victory: 'PEACE',
    Pointing_Up: 'ATTENTION',
    Pointing_Thumb: 'ME',
    ILoveYou: 'I LOVE YOU',
    OK: 'OK',
    Pinch: 'PINCH',
    Rock: 'ROCK',
    Call_Me: 'CALL',
    Stop: 'STOP',
    Thumb_Up: 'YES',
    Thumb_Down: 'NO',
    Open_Palm_Up: 'HELLO',
    Closed_Fist_Up: 'STOP',
    Victory_Up: 'PEACE',
    Pointing_Up_Thumb: 'ME',
    ILoveYou_Up: 'I LOVE YOU',
    OK_Up: 'OK',
    Pinch_Up: 'PINCH',
    Rock_Up: 'ROCK',
    Call_Me_Up: 'CALL',
    Stop_Up: 'STOP',
  };
  return mapping[label] ?? '';
}

// Temporal smoother for stable gesture recognition
class TemporalSmoother {
  private windowSize = 6;
  private stableFrames = 4;
  private cooldownMs = 600;
  private neutralFramesToUnlock = 4;
  private buffer: string[] = [];
  private lastCommittedAt = 0;
  private lockedToken = '';
  private neutralStreak = 0;

  push(token: string): string | null {
    if (!token) {
      this.neutralStreak += 1;
      if (this.neutralStreak >= this.neutralFramesToUnlock) {
        this.lockedToken = '';
        this.buffer = [];
      }
      return null;
    }
    
    this.neutralStreak = 0;
    if (this.lockedToken && token === this.lockedToken) return null;

    this.buffer.push(token);
    if (this.buffer.length > this.windowSize) this.buffer.shift();
    
    const majority = this.majorityVote(this.buffer);
    const count = this.buffer.filter(t => t === majority).length;
    const now = Date.now();
    const inCooldown = now - this.lastCommittedAt < this.cooldownMs;
    
    if (count >= this.stableFrames && !inCooldown && majority !== this.lockedToken) {
      this.lockedToken = majority;
      this.lastCommittedAt = now;
      this.buffer = [];
      return majority;
    }
    return null;
  }

  private majorityVote(arr: string[]): string {
    const freq: { [key: string]: number } = {};
    for (const t of arr) freq[t] = (freq[t] || 0) + 1;
    
    let best = '';
    let bestCount = 0;
    for (const [k, v] of Object.entries(freq)) {
      if (v > bestCount) {
        best = k;
        bestCount = v;
      }
    }
    return best;
  }
}

@Component({
  selector: 'app-sign-to-text',
  templateUrl: './sign-to-text.component.html',
  styleUrls: ['./sign-to-text.component.scss'],
  imports: [IonButton, IonContent, IonHeader, IonTitle, IonToolbar, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonSelect, IonSelectOption, IonLabel, IonItem, FormsModule, CommonModule]
})
export class SignToTextComponent implements OnDestroy {
  @ViewChild('videoElement') videoElement!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasElement') canvasElement!: ElementRef<HTMLCanvasElement>;

  private http = inject(HttpClient);
  
  // MediaPipe components
  private recognizer: any = null;
  private drawingUtils: any = null;
  private smoother = new TemporalSmoother();
  private animationHandle: number | null = null;
  private stream: MediaStream | null = null;
  
  // UI state
  isRecognizing = false;
  recognizedText = '';
  translatedText = '';
  targetLanguage: 'ta' | 'hi' | 'te' | 'ml' | 'kn' = 'ta';
  loading = false;
  error = '';
  status = 'Ready to start';

  async ngOnDestroy() {
    await this.stopRecognition();
  }

  async startRecognition() {
    try {
      this.status = 'Loading MediaPipe model...';
      this.isRecognizing = true;
      this.error = '';

      // Load MediaPipe dynamically
      console.log('Loading MediaPipe...');
      const { FilesetResolver, GestureRecognizer, DrawingUtils } = await import('@mediapipe/tasks-vision');
      console.log('MediaPipe loaded successfully');
      
      const filesetResolver = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
      );
      console.log('FilesetResolver created');

      this.recognizer = await GestureRecognizer.createFromOptions(filesetResolver, {
        baseOptions: {
          modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',
        },
        numHands: 2,
        runningMode: 'VIDEO',
      });
      console.log('GestureRecognizer created');

      const canvas = this.canvasElement.nativeElement;
      const ctx = canvas.getContext('2d');
      this.drawingUtils = ctx ? new DrawingUtils(ctx) : null;

      this.status = 'Requesting camera access...';
      console.log('Requesting camera access...');
      this.stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' }, 
        audio: false 
      });
      console.log('Camera access granted');
      
      const video = this.videoElement.nativeElement;
      video.srcObject = this.stream;
      await video.play();
      console.log('Video started playing');

      this.status = 'Listening for gestures...';
      this.processFrame();
      
    } catch (error) {
      console.error('Error starting recognition:', error);
      this.error = 'Failed to start camera or load model';
      this.isRecognizing = false;
      this.status = 'Error occurred';
    }
  }

  private processFrame() {
    if (!this.isRecognizing || !this.recognizer) return;

    const video = this.videoElement.nativeElement;
    const canvas = this.canvasElement.nativeElement;
    const ctx = canvas.getContext('2d');
    
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    const nowInMs = Date.now();
    const result: GestureResult = this.recognizer.recognizeForVideo(video, nowInMs);
    
    if (result) {
      const landmarks = result.landmarks ?? [];
      for (const hand of landmarks) {
        if (this.drawingUtils) {
          this.drawingUtils.drawConnectors(hand, this.recognizer.HAND_CONNECTIONS);
        }
      }
      
      const categories = result.gestures?.[0] ?? [];
      const top = categories[0];
      const token = mapGestureToText(top);
      const committed = this.smoother.push(token);
      
      if (committed) {
        this.recognizedText += (this.recognizedText ? ' ' : '') + committed;
      }
    }

    this.animationHandle = requestAnimationFrame(() => this.processFrame());
  }

  async stopRecognition() {
    this.isRecognizing = false;
    this.status = 'Stopped';
    
    if (this.animationHandle) {
      cancelAnimationFrame(this.animationHandle);
      this.animationHandle = null;
    }
    
    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        track.stop();
      }
      this.stream = null;
    }
    
    if (this.recognizer) {
      this.recognizer.close();
      this.recognizer = null;
    }
  }

  clearText() {
    this.recognizedText = '';
    this.translatedText = '';
    this.error = '';
  }

  async translateText() {
    if (!this.recognizedText.trim()) {
      this.error = 'No text to translate';
      return;
    }

    this.loading = true;
    this.error = '';
    this.translatedText = '';

    try {
      const body = { q: this.recognizedText, source: 'en', target: this.targetLanguage };
      
      // Try local backend first
      try {
        const res: any = await firstValueFrom(this.http.post('http://localhost:5000/translate', body));
        this.translatedText = res?.translatedText || '';
      } catch (_) {
        this.translatedText = '';
      }

      // Fallback to LibreTranslate
      if (!this.translatedText) {
        try {
          const libreBody = { ...body, format: 'text' } as any;
          const resLibre: any = await firstValueFrom(
            this.http.post('https://libretranslate.com/translate', libreBody, {
              headers: { 'Content-Type': 'application/json' },
            })
          );
          this.translatedText = typeof resLibre === 'string' ? resLibre : (resLibre?.translatedText || '');
        } catch (e) {
          this.translatedText = '';
        }
      }

      // Fallback to MyMemory
      if (!this.translatedText) {
        try {
          const pair = `en|${this.targetLanguage}`;
          const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(this.recognizedText)}&langpair=${encodeURIComponent(pair)}`;
          const resMM: any = await firstValueFrom(this.http.get(url));
          const txt = resMM?.responseData?.translatedText;
          if (typeof txt === 'string' && txt.trim()) {
            this.translatedText = txt.trim();
          }
        } catch (e) {
          this.translatedText = '';
        }
      }

      if (!this.translatedText) {
        throw new Error('No translation received');
      }

    } catch (e) {
      this.error = 'Translation failed. Please try again.';
    } finally {
      this.loading = false;
    }
  }
}
