import {Injectable} from '@angular/core';
import {TranslationService} from '../translate.service';

const DEFAULT_SPOKEN_LANGUAGE = 'en';

@Injectable({
  providedIn: 'root',
})
export abstract class LanguageDetectionService {
  constructor(private translationService: TranslationService) {}

  abstract init(): Promise<void>;

  abstract detectSpokenLanguage(text: string): Promise<string>;

  protected languageCode(language: string): string {
    return DEFAULT_SPOKEN_LANGUAGE;
  }
}
