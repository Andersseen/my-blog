import { RESPONSE } from '@analogjs/router/tokens';
import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VoltNativeButton } from '@voltui/components/quartz';

import { injectAppI18n } from '../i18n/i18n';
import { SeoService } from '../seo/seo.service';
import { SITE_TITLE } from '../site';

/** "Page not found", with a real 404 status when the server renders it. */
@Component({
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, VoltNativeButton],
  template: `
    <section class="flex min-h-[55vh] flex-col items-center justify-center gap-4 text-center">
      <h1 class="text-4xl font-bold tracking-tight sm:text-5xl">{{ i18n.t('error.notFoundTitle') }}</h1>
      <p class="max-w-md text-lg text-muted-foreground">{{ i18n.t('error.notFoundDescription') }}</p>
      <a voltButton size="lg" class="mt-4 min-h-11" [routerLink]="i18n.path('/')">{{
        i18n.t('error.backToHome')
      }}</a>
    </section>
  `,
})
export class NotFound {
  protected readonly i18n = injectAppI18n();

  constructor() {
    const response = inject(RESPONSE, { optional: true });
    if (response) response.statusCode = 404;
    const seo = inject(SeoService);
    effect(() =>
      seo.set({
        title: `${this.i18n.t('error.notFoundTitle')} | ${SITE_TITLE}`,
        description: this.i18n.t('error.notFoundDescription'),
        path: '/',
        noindex: true,
      }),
    );
  }
}
