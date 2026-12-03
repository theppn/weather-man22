import { APP_INITIALIZER, ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { provideHttpClient } from '@angular/common/http';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { environment } from '../environments/environment';
import { AppConfigurationService } from './services/app-configuration.service';
import { UserSettingsService } from './services/user-settings.service';


export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    provideAppInitializer(() => {
      const appConfigService = inject(AppConfigurationService);
      return appConfigService.loadConfig();
    }),
    provideTranslateService({
      loader: provideTranslateHttpLoader({
        prefix: './i18n/',
        suffix: '.json'
      }),
      fallbackLang: 'en',
      lang: environment.userDefaultSettings.language
    }),
    provideAppInitializer(() => {
      const translate = inject(TranslateService);
      const userSettingsService = inject(UserSettingsService);
      // `lang` and `fallbackLang` from provideTranslateService() are already applied;
      // call addLangs() to register additional languages the user can switch to.
      translate.addLangs(['fr', 'en']);
      translate.use(userSettingsService.loadSettingsFromStorage().language);
    })
  ]
};
