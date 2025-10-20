import {provideTransloco} from '@jsverse/transloco';
import {HttpLoader, translocoScopes} from './transloco.loader';
import {SITE_LANGUAGES} from './languages';

export const AppTranslocoProviders = [
  provideTransloco({
    config: {
      availableLangs: ['en'],
      defaultLang: 'en',
      fallbackLang: 'en',
      reRenderOnLangChange: true,
      prodMode: true,
      missingHandler: {
        useFallbackTranslation: true,
      },
    },
    loader: HttpLoader,
  }),
  translocoScopes,
];
