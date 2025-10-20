import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { Subscription } from 'rxjs';
import { SpeechService, SpeechError } from '../../services/speech.service';

interface Language {
  code: string;
  name: string;
  nativeName: string;
}

@Component({
  selector: 'app-voice',
  templateUrl: './voice.component.html',
  styleUrls: ['./voice.component.css']
})
export class VoiceComponent implements OnInit, OnDestroy {
  @ViewChild('textArea', { static: false }) textArea!: ElementRef<HTMLTextAreaElement>;

  // Language options for Indian languages
  languages: Language[] = [
    { code: 'en-IN', name: 'English (India)', nativeName: 'English' },
    { code: 'ta-IN', name: 'Tamil', nativeName: 'தமிழ்' },
    { code: 'hi-IN', name: 'Hindi', nativeName: 'हिन्दी' },
    { code: 'te-IN', name: 'Telugu', nativeName: 'తెలుగు' },
    { code: 'ml-IN', name: 'Malayalam', nativeName: 'മലയാളം' },
    { code: 'kn-IN', name: 'Kannada', nativeName: 'ಕನ್ನಡ' }
  ];

  selectedLanguage: string = 'en-IN';
  transcript: string = '';
  isListening: boolean = false;
  error: SpeechError | null = null;
  successMessage: string = '';

  private subscriptions: Subscription[] = [];

  constructor(public speechService: SpeechService) {}

  ngOnInit(): void {
    // Subscribe to speech service observables
    this.subscriptions.push(
      this.speechService.isListening$.subscribe((listening: boolean) => {
        this.isListening = listening;
      })
    );

    this.subscriptions.push(
      this.speechService.transcript$.subscribe((transcript: string) => {
        this.transcript = transcript;
        this.autoScrollTextArea();
      })
    );

    this.subscriptions.push(
      this.speechService.error$.subscribe((error: SpeechError | null) => {
        this.error = error;
        if (error) {
          this.successMessage = '';
        }
      })
    );

    // Check if Web Speech API is supported
    if (!this.speechService.isSupported()) {
      this.error = {
        error: 'unsupported',
        message: 'Your browser does not support the Web Speech API. Please use Chrome or Edge browser.'
      };
    }
  }

  ngOnDestroy(): void {
    // Clean up subscriptions
    this.subscriptions.forEach(sub => sub.unsubscribe());
    
    // Stop listening if currently active
    if (this.isListening) {
      this.speechService.stopListening();
    }
  }

  /**
   * Start voice recognition
   */
  async startRecording(): Promise<void> {
    this.error = null;
    this.successMessage = '';
    
    // Check if speech recognition is supported
    if (!this.speechService.isSupported()) {
      this.error = {
        error: 'unsupported',
        message: 'Your browser does not support the Web Speech API. Please use Chrome or Edge browser.'
      };
      return;
    }
    
    // Check microphone permissions first
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // If we get here, microphone access is granted
      stream.getTracks().forEach(track => track.stop()); // Stop the test stream
      
      // Set the selected language
      this.speechService.setLanguage(this.selectedLanguage);
      
      // Start listening
      this.speechService.startListening();
      
    } catch (permissionError) {
      console.error('Microphone permission error:', permissionError);
      this.error = {
        error: 'permission-denied',
        message: 'Microphone access denied. Please allow microphone permissions and try again. Click the microphone icon in your browser\'s address bar to enable permissions.'
      };
    }
  }

  /**
   * Stop voice recognition
   */
  stopRecording(): void {
    this.speechService.stopListening();
  }

  /**
   * Clear the transcript
   */
  clearText(): void {
    this.speechService.clearTranscript();
    this.successMessage = '';
    this.error = null;
  }

  /**
   * Copy text to clipboard
   */
  async copyText(): Promise<void> {
    const finalText = this.speechService.getFinalTranscript();
    if (!finalText.trim()) {
      this.showSuccessMessage('No text to copy');
      return;
    }

    try {
      await navigator.clipboard.writeText(finalText);
      this.showSuccessMessage('Text copied to clipboard!');
    } catch (err) {
      // Fallback for older browsers
      this.fallbackCopyTextToClipboard(finalText);
    }
  }

  /**
   * Fallback copy method for older browsers
   */
  private fallbackCopyTextToClipboard(text: string): void {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      const successful = document.execCommand('copy');
      if (successful) {
        this.showSuccessMessage('Text copied to clipboard!');
      } else {
        this.showSuccessMessage('Failed to copy text');
      }
    } catch (err) {
      this.showSuccessMessage('Failed to copy text');
    }

    document.body.removeChild(textArea);
  }

  /**
   * Download text as a file
   */
  downloadText(): void {
    const finalText = this.speechService.getFinalTranscript();
    if (!finalText.trim()) {
      this.showSuccessMessage('No text to download');
      return;
    }

    const blob = new Blob([finalText], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    // Generate filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const languageName = this.languages.find(lang => lang.code === this.selectedLanguage)?.name || 'text';
    link.download = `voice-to-text-${languageName}-${timestamp}.txt`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    this.showSuccessMessage('Text downloaded successfully!');
  }

  /**
   * Handle language change
   */
  onLanguageChange(): void {
    this.speechService.setLanguage(this.selectedLanguage);
    
    // If currently listening, restart with new language
    if (this.isListening) {
      this.speechService.stopListening();
      setTimeout(() => {
        this.speechService.startListening();
      }, 100);
    }
  }

  /**
   * Auto-scroll text area to bottom
   */
  private autoScrollTextArea(): void {
    if (this.textArea) {
      setTimeout(() => {
        this.textArea.nativeElement.scrollTop = this.textArea.nativeElement.scrollHeight;
      }, 100);
    }
  }

  /**
   * Show success message
   */
  private showSuccessMessage(message: string): void {
    this.successMessage = message;
    this.error = null;
    
    // Clear message after 3 seconds
    setTimeout(() => {
      this.successMessage = '';
    }, 3000);
  }

  /**
   * Get the native name for the selected language
   */
  getSelectedLanguageNativeName(): string {
    const language = this.languages.find(lang => lang.code === this.selectedLanguage);
    return language ? language.nativeName : '';
  }

  /**
   * Check if any text is available for actions
   */
  hasText(): boolean {
    return this.speechService.getFinalTranscript().trim().length > 0;
  }
}
