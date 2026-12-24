import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Location } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';

import { injectAppI18n } from './i18n/i18n';
import { BackToTop } from './shell/back-to-top';
import { SiteFooter } from './shell/site-footer';
import { SiteHeader } from './shell/site-header';
import { ThemeService } from './theme/theme.service';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, SiteHeader, SiteFooter, BackToTop],
  template: `
    @if (admin()) {
      <router-outlet />
    } @else {
      <a
        href="{{ url() }}#main-content"
        class="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >{{ i18n.t('nav.skipToContent') }}</a
      >
      <div class="site-backdrop">
        <div class="curtain">
          <app-site-header />
          <main
            id="main-content"
            tabindex="-1"
            class="shell flex-1 pt-6 pb-16 outline-none sm:pt-8"
          >
            <router-outlet />
          </main>
        </div>
        <app-site-footer />
      </div>
      @if (home()) {
        <app-back-to-top />
      }
    }
  `,
})
export class App {
  protected readonly i18n = injectAppI18n();
  private readonly location = inject(Location);

  /** Current path. `Location` is right before the first navigation ends; `Router.url` is not. */
  protected readonly url = toSignal(
    inject(Router).events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(() => this.location.path()),
    ),
    { initialValue: this.location.path() },
  );

  /** ForgeCMS brings its own shell. */
  protected readonly admin = computed(() => /^\/admin(?:[/?]|$)/.test(this.url()));

  protected readonly home = computed(
    () => (this.url().split('?')[0] || '/') === this.i18n.path('/'),
  );

  constructor() {
    // Created here so the admin follows the reader's light or dark choice too.
    inject(ThemeService);
  }
}
