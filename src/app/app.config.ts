import { provideFileRouter, withExtraRoutes } from '@analogjs/router';
import { RESPONSE } from '@analogjs/router/tokens';
import {
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
  inject,
  type ApplicationConfig,
} from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import {
  withComponentInputBinding,
  withInMemoryScrolling,
  withNavigationErrorHandler,
} from '@angular/router';
import { provideEtymaAnalog, withLocalizedRoutes } from '@etyma/analog';
import { provideEtyma } from '@etyma/angular';
import { provideForgeCms } from '@forge-cms/angular';
import { provideVoltTheme, voltCustomColor } from '@voltui/components/quartz';
import { provideMovement } from 'angular-movement';

import { i18n } from './i18n/i18n';
import { SITE_URL } from './site';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideFileRouter(
      // The ForgeCMS admin comes first: the localized tree ends in a catch-all.
      withExtraRoutes([
        { path: 'admin', loadChildren: () => import('./admin/admin.routes').then(m => m.routes) },
      ]),
      withLocalizedRoutes(),
      // The admin reads its configuration through component inputs.
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
      // A page whose data cannot be loaded must not reach search engines as an empty 200.
      withNavigationErrorHandler(({ error }) => {
        console.error('Navigation failed:', error);
        const response = inject(RESPONSE, { optional: true });
        if (response) response.statusCode = 503;
      }),
    ),
    provideClientHydration(withEventReplay()),
    provideEtyma(i18n),
    provideEtymaAnalog({ origin: SITE_URL }),
    // The palette is in styles.css. Light or dark belongs to ThemeService and to index.html.
    provideVoltTheme({ color: voltCustomColor('andersseen'), style: 'soft' }),
    provideMovement({ duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }),
    provideForgeCms({ baseUrl: '/api/v1', authBaseUrl: '/api/auth', credentials: 'include' }),
  ],
};
