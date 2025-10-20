import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface SpeechRecognitionResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
}

export interface SpeechError {
  error: string;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class SpeechService {
  private recognition: any;
  private isListeningSubject = new BehaviorSubject<boolean>(false);
  private transcriptSubject = new BehaviorSubject<string>('');
  private errorSubject = new BehaviorSubject<SpeechError | null>(null);
  private currentLanguage = 'en-IN';

  public isListening$ = this.isListeningSubject.asObservable();
  public transcript$ = this.transcriptSubject.asObservable();
  public error$ = this.errorSubject.asObservable();

  constructor() {
    this.initializeSpeechRecognition();
  }

  /**
   * Initialize the Web Speech API recognition
   */
  private initializeSpeechRecognition(): void {
    // Check if browser supports Web Speech API
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      this.errorSubject.next({
        error: 'unsupported',
        message: 'Your browser does not support the Web Speech API. Please use Chrome or Edge browser.'
      });
      return;
    }

    try {
      // Create speech recognition instance
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      this.recognition = new SpeechRecognition();
      
      // Configure recognition settings for better accuracy
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = this.currentLanguage;
      this.recognition.maxAlternatives = 1;
      
      // Additional settings for better accuracy
      if (this.recognition.serviceURI) {
        this.recognition.serviceURI = 'wss://www.google.com/speech-api/full-duplex/v1/up';
      }
      
    } catch (error) {
      this.errorSubject.next({
        error: 'initialization-failed',
        message: 'Failed to initialize speech recognition. Please refresh the page and try again.'
      });
      return;
    }

    // Attach initial event handlers
    this.attachEventHandlers();
  }

  /**
   * Start speech recognition
   */
  startListening(): void {
    if (!this.recognition) {
      this.errorSubject.next({
        error: 'unsupported',
        message: 'Speech recognition is not supported in this browser.'
      });
      return;
    }

    // Clear any previous errors
    this.errorSubject.next(null);

    // Stop any existing recognition first
    if (this.isListeningSubject.value) {
      this.recognition.stop();
    }

    // Wait for recognition to fully stop before starting again
    setTimeout(() => {
      try {
        // Reinitialize recognition to ensure clean state
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        // Configure recognition settings for better accuracy
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = this.currentLanguage;
        this.recognition.maxAlternatives = 1;
        
        // Additional settings for better accuracy
        if (this.recognition.serviceURI) {
          this.recognition.serviceURI = 'wss://www.google.com/speech-api/full-duplex/v1/up';
        }

        // Reattach event handlers
        this.attachEventHandlers();
        
        // Start recognition
        this.recognition.start();
        
      } catch (error) {
        console.error('Speech recognition start error:', error);
        this.errorSubject.next({
          error: 'start-failed',
          message: 'Failed to start speech recognition. Please check your microphone permissions and try again.'
        });
      }
    }, 200);
  }

  /**
   * Attach event handlers to recognition instance
   */
  private attachEventHandlers(): void {
    // Handle recognition results
    this.recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        const confidence = event.results[i][0].confidence;

        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      // Get current transcript without interim results
      const currentTranscript = this.transcriptSubject.value;
      
      // Remove any previous interim results and add new ones
      const baseTranscript = currentTranscript.replace(/\s*\[.*?\]\s*$/, '');
      const newTranscript = baseTranscript + finalTranscript + (interimTranscript ? ` [${interimTranscript}]` : '');
      
      this.transcriptSubject.next(newTranscript.trim());
    };

    // Handle recognition start
    this.recognition.onstart = () => {
      this.isListeningSubject.next(true);
      this.errorSubject.next(null);
    };

    // Handle recognition end
    this.recognition.onend = () => {
      this.isListeningSubject.next(false);
    };

    // Handle recognition errors
    this.recognition.onerror = (event: any) => {
      this.isListeningSubject.next(false);
      
      let errorMessage = 'An error occurred during speech recognition.';
      
      switch (event.error) {
        case 'no-speech':
          errorMessage = 'No speech was detected. Please try again.';
          break;
        case 'audio-capture':
          errorMessage = 'No microphone was found. Please ensure a microphone is connected.';
          break;
        case 'not-allowed':
          errorMessage = 'Permission to use microphone was denied. Please allow microphone access.';
          break;
        case 'network':
          errorMessage = 'Network error occurred. Please check your internet connection.';
          break;
        case 'service-not-allowed':
          errorMessage = 'Speech recognition service is not allowed.';
          break;
        case 'bad-grammar':
          errorMessage = 'Speech recognition grammar error.';
          break;
        case 'language-not-supported':
          errorMessage = 'The selected language is not supported.';
          break;
        default:
          errorMessage = `Speech recognition error: ${event.error}`;
      }

      this.errorSubject.next({
        error: event.error,
        message: errorMessage
      });
    };
  }

  /**
   * Stop speech recognition
   */
  stopListening(): void {
    if (this.recognition && this.isListeningSubject.value) {
      this.recognition.stop();
    }
  }

  /**
   * Set the language for speech recognition
   */
  setLanguage(language: string): void {
    this.currentLanguage = language;
    if (this.recognition) {
      this.recognition.lang = language;
    }
  }

  /**
   * Get the current language
   */
  getCurrentLanguage(): string {
    return this.currentLanguage;
  }

  /**
   * Clear the current transcript
   */
  clearTranscript(): void {
    this.transcriptSubject.next('');
  }

  /**
   * Get transcript without interim results
   */
  getFinalTranscript(): string {
    const transcript = this.transcriptSubject.value;
    return transcript.replace(/\s*\[.*?\]\s*$/, '').trim();
  }

  /**
   * Get only interim results
   */
  getInterimTranscript(): string {
    const transcript = this.transcriptSubject.value;
    const match = transcript.match(/\s*\[(.*?)\]\s*$/);
    return match ? match[1] : '';
  }

  /**
   * Get the current transcript
   */
  getCurrentTranscript(): string {
    return this.transcriptSubject.value;
  }

  /**
   * Check if speech recognition is currently listening
   */
  isCurrentlyListening(): boolean {
    return this.isListeningSubject.value;
  }

  /**
   * Check if Web Speech API is supported
   */
  isSupported(): boolean {
    return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
  }
}
