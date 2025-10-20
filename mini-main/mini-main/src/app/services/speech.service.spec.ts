import { TestBed } from '@angular/core/testing';
import { SpeechService } from './speech.service';

describe('SpeechService', () => {
  let service: SpeechService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SpeechService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have default language set to en-IN', () => {
    expect(service.getCurrentLanguage()).toBe('en-IN');
  });

  it('should be able to set language', () => {
    service.setLanguage('hi-IN');
    expect(service.getCurrentLanguage()).toBe('hi-IN');
  });

  it('should clear transcript', () => {
    service.clearTranscript();
    expect(service.getCurrentTranscript()).toBe('');
  });
});




