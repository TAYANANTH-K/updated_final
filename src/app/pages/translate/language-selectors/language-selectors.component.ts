import {Component, HostBinding, inject, OnInit} from '@angular/core';
import {
  FlipTranslationDirection,
  SetSignedLanguage,
  SetSpokenLanguage,
} from '../../../modules/translate/translate.actions';
import {Store} from '@ngxs/store';
import {Observable} from 'rxjs';
import {TranslationService} from '../../../modules/translate/translate.service';
import {BaseComponent} from '../../../components/base/base.component';
import {takeUntil, tap} from 'rxjs/operators';
import {addIcons} from 'ionicons';
import {swapHorizontal} from 'ionicons/icons';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import {LanguageSelectorComponent} from '../language-selector/language-selector.component';
import {AsyncPipe, NgTemplateOutlet} from '@angular/common';
import {MatTooltipModule} from '@angular/material/tooltip';
import {TranslocoDirective, TranslocoPipe} from '@jsverse/transloco';
import {MatProgressSpinner} from '@angular/material/progress-spinner';
import {MatTreeModule} from '@angular/material/tree';
import {CdkTreeModule} from '@angular/cdk/tree';
import {NgxFilesizeModule} from 'ngx-filesize';
import {FlagIconComponent} from '../../../components/flag-icon/flag-icon.component';

@Component({
  selector: 'app-language-selectors',
  templateUrl: './language-selectors.component.html',
  styleUrls: ['./language-selectors.component.scss'],
  imports: [LanguageSelectorComponent, AsyncPipe, MatTooltipModule, TranslocoPipe, IonButton, IonIcon, FlagIconComponent],
})
export class LanguageSelectorsComponent extends BaseComponent implements OnInit {
  private store = inject(Store);
  translation = inject(TranslationService);

  spokenToSigned$: Observable<boolean>;
  spokenLanguage$: Observable<string>;
  signedLanguage$: Observable<string>;
  detectedLanguage$: Observable<string>;

  @HostBinding('class.spoken-to-signed') spokenToSigned: boolean;

  constructor() {
    super();
    this.spokenToSigned$ = this.store.select<boolean>(state => state.translate.spokenToSigned);
    this.spokenLanguage$ = this.store.select<string>(state => state.translate.spokenLanguage);
    this.signedLanguage$ = this.store.select<string>(state => state.translate.signedLanguage);
    this.detectedLanguage$ = this.store.select<string>(state => state.translate.detectedLanguage);

    addIcons({swapHorizontal});
  }

  ngOnInit() {
    this.spokenToSigned$
      .pipe(
        tap(spokenToSigned => {
          this.spokenToSigned = spokenToSigned;
        }),
        takeUntil(this.ngUnsubscribe)
      )
      .subscribe();
  }

  setSignedLanguage(lang: string): void {
    if (lang === 'ase') { // Only allow American Sign Language
      this.store.dispatch(new SetSignedLanguage(lang));
    }
  }

  setSpokenLanguage(lang: string): void {
    if (lang === 'en') { // Only allow English
      this.store.dispatch(new SetSpokenLanguage(lang));
    }
  }

  swapLanguages(): void {
    // Disable language swapping since we only have one language pair
  }
}
