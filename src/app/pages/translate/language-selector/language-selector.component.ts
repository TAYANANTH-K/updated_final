import {Component, inject, Input} from '@angular/core';
import {TranslocoDirective} from '@jsverse/transloco';
import {FlagIconComponent} from '../../../components/flag-icon/flag-icon.component';

@Component({
  selector: 'app-language-selector',
  templateUrl: './language-selector.component.html',
  styleUrls: ['./language-selector.component.scss'],
  imports: [FlagIconComponent, TranslocoDirective],
})
export class LanguageSelectorComponent {
  @Input() flags = false;
  @Input() hasLanguageDetection = false;
  @Input() languages: string[];
  @Input() translationKey: string;
  @Input() language: string | null;
}
