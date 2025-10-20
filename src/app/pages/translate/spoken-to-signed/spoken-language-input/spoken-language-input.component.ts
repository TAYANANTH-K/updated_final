import { Component, OnInit, OnDestroy, ViewChild, ElementRef, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { SpeechService, SpeechError } from '../../../../core/services/speech.service';
import { Store } from '@ngxs/store';
import { SetSpokenLanguageText } from '../../../../modules/translate/translate.actions';
import { BaseComponent } from '../../../../components/base/base.component';
import { takeUntil } from 'rxjs/operators';

interface Language {
  code: string;
  name: string;
  nativeName: string;
}

@Component({
  selector: 'app-spoken-language-input',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './spoken-language-input.component.html',
  styleUrls: ['./spoken-language-input.component.scss'],
})
export class SpokenLanguageInputComponent extends BaseComponent implements OnInit, OnDestroy {
  @ViewChild('textArea', { static: false }) textArea!: ElementRef<HTMLTextAreaElement>;

  private store = inject(Store);
  private subscriptions: Subscription[] = [];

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
  loading = false;
  translatedText = '';

  @Input() isMobile = false;

  constructor(public speechService: SpeechService, private http: HttpClient) {
    super();
  }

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
        // Do NOT dispatch on every change; dispatch only on Convert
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

  override ngOnDestroy(): void {
    // Clean up subscriptions
    this.subscriptions.forEach(sub => sub.unsubscribe());
    
    // Stop listening if currently active
    if (this.isListening) {
      this.speechService.stopListening();
    }
    
    super.ngOnDestroy();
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
    this.store.dispatch(new SetSpokenLanguageText(''));
    this.translatedText = '';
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
   * Convert non-English transcript to English and dispatch to sign creation
   */
  async convertToEnglish(): Promise<void> {
    const finalText = this.speechService.getFinalTranscript();
    if (!finalText.trim()) {
      this.showSuccessMessage('No text to convert');
      return;
    }

    // If already English, just use as-is
    const isEnglish = this.selectedLanguage.toLowerCase().startsWith('en');
    this.loading = true;
    this.error = null;
    this.translatedText = '';
    try {
      if (isEnglish) {
        this.translatedText = finalText;
      } else {
        const sourceLang = this.selectedLanguage.split('-')[0];
        // Try LibreTranslate
        try {
          const body: any = {q: finalText, source: sourceLang, target: 'en', format: 'text'};
          const resLibre: any = await this.http.post('https://libretranslate.com/translate', body, {
            headers: {['Content-Type']: 'application/json'},
          }).toPromise();
          this.translatedText = typeof resLibre === 'string' ? resLibre : (resLibre?.translatedText || '');
        } catch (_) {
          this.translatedText = '';
        }
        // Fallback to MyMemory
        if (!this.translatedText) {
          try {
            const pair = `${encodeURIComponent(sourceLang)}|en`;
            const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(finalText)}&langpair=${pair}`;
            const resMM: any = await this.http.get(url).toPromise();
            const txt = resMM?.responseData?.translatedText;
            if (typeof txt === 'string' && txt.trim()) {
              this.translatedText = txt.trim();
            }
          } catch (_) {
            this.translatedText = '';
          }
        }
        // Fallback to Google public endpoint
        if (!this.translatedText) {
          try {
            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=en&dt=t&q=${encodeURIComponent(finalText)}`;
            const resGoogle: any = await this.http.get(url).toPromise();
            if (Array.isArray(resGoogle) && resGoogle[0]) {
              this.translatedText = resGoogle[0].map((item: any) => item[0]).join('');
            }
          } catch (_) {
            this.translatedText = '';
          }
        }
        if (!this.translatedText) {
          throw new Error('Translation failed');
        }
      }
      // Dispatch to sign creation flow
      this.store.dispatch(new SetSpokenLanguageText(this.translatedText));
      this.showSuccessMessage('Converted to English');
    } catch (e) {
      this.error = {error: 'translation-failed', message: 'Failed to convert to English'};
    } finally {
      this.loading = false;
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