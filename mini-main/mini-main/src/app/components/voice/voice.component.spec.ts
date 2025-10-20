import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { VoiceComponent } from './voice.component';
import { SpeechService } from '../services/speech.service';

describe('VoiceComponent', () => {
  let component: VoiceComponent;
  let fixture: ComponentFixture<VoiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VoiceComponent ],
      imports: [ FormsModule ],
      providers: [ SpeechService ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VoiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default language set to en-IN', () => {
    expect(component.selectedLanguage).toBe('en-IN');
  });

  it('should have languages array with Indian languages', () => {
    expect(component.languages.length).toBeGreaterThan(0);
    expect(component.languages.some(lang => lang.code === 'en-IN')).toBeTruthy();
    expect(component.languages.some(lang => lang.code === 'ta-IN')).toBeTruthy();
    expect(component.languages.some(lang => lang.code === 'hi-IN')).toBeTruthy();
  });

  it('should have empty transcript initially', () => {
    expect(component.transcript).toBe('');
  });

  it('should not be listening initially', () => {
    expect(component.isListening).toBeFalsy();
  });
});




