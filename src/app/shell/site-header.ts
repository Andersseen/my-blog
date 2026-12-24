import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  VoltDropdownMenu,
  VoltDropdownMenuItem,
  VoltDropdownMenuTrigger,
  VoltNativeButton,
} from '@voltui/components/quartz';
import { LmnCheckIcon } from 'lumen-icons/check';
import { LmnChevronDownIcon } from 'lumen-icons/chevron-down';
import { LmnGlobeAltIcon } from 'lumen-icons/globe-alt';
import { LmnMoonIcon } from 'lumen-icons/moon';
import { LmnSunIcon } from 'lumen-icons/sun';

import { injectAppI18n } from '../i18n/i18n';
import { AUTHOR_USERNAME, SITE_TITLE } from '../site';
import { ThemeService } from '../theme/theme.service';

type Locale = 'es' | 'en' | 'uk';

@Component({
  selector: 'app-site-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'sticky top-0 z-40 block site-header' },
  imports: [
    RouterLink,
    RouterLinkActive,
    VoltDropdownMenu,
    VoltDropdownMenuItem,
    VoltDropdownMenuTrigger,
    VoltNativeButton,
    LmnCheckIcon,
    LmnChevronDownIcon,
    LmnGlobeAltIcon,
    LmnMoonIcon,
    LmnSunIcon,
  ],
  template: `
    <header class="shell flex min-h-16 items-center justify-between gap-3 py-2">
      <a [routerLink]="i18n.path('/')" [attr.aria-label]="title + ' @' + username" class="nav-brand">
        <span class="logo-mark size-8" aria-hidden="true"></span>
        <span class="max-sm:sr-only">&#64;{{ username }}</span>
      </a>

      <div class="flex items-center gap-1 sm:gap-2">
        <nav [attr.aria-label]="i18n.t('nav.aria')" class="flex items-center">
          <a
            [routerLink]="i18n.path('/')"
            routerLinkActive="nav-active"
            [routerLinkActiveOptions]="{ exact: true }"
            ariaCurrentWhenActive="page"
            class="nav-link max-sm:hidden"
            >{{ i18n.t('nav.home') }}</a
          >
          <a
            [routerLink]="i18n.path('/blog')"
            routerLinkActive="nav-active"
            ariaCurrentWhenActive="page"
            class="nav-link"
            >{{ i18n.t('nav.blog') }}</a
          >
        </nav>

        <button
          voltButton
          type="button"
          variant="ghost"
          class="h-11 gap-1.5 px-3"
          [voltDropdownMenu]="languages"
          placement="bottom-end"
          data-testid="language"
          [attr.aria-label]="i18n.t('language.label') + ': ' + labelOf(i18n.locale())"
        >
          <lmn-globe-alt [size]="20" />
          <span>{{ labelOf(i18n.locale()) }}</span>
          <span class="max-sm:hidden"><lmn-chevron-down [size]="14" /></span>
        </button>

        <button
          voltButton
          type="button"
          variant="ghost"
          size="icon"
          class="size-11"
          role="switch"
          data-testid="theme"
          [attr.aria-checked]="theme.theme() === 'dark'"
          [attr.aria-label]="i18n.t('theme.dark')"
          (click)="theme.toggle()"
        >
          @if (theme.theme() === 'dark') {
            <lmn-moon [size]="20" />
          } @else {
            <lmn-sun [size]="20" />
          }
        </button>
      </div>

      <ng-template #languages>
        <volt-dropdown-menu>
          @for (locale of i18n.locales; track locale) {
            <volt-dropdown-menu-item
              class="language-option"
              [attr.data-testid]="'language-' + locale"
              [attr.aria-current]="locale === i18n.locale() ? 'true' : null"
              (click)="switchTo(locale)"
            >
              <span class="flex-1" [attr.lang]="locale">{{ names[locale] }}</span>
              @if (locale === i18n.locale()) {
                <lmn-check [size]="16" />
              }
            </volt-dropdown-menu-item>
          }
        </volt-dropdown-menu>
      </ng-template>
    </header>
  `,
})
export class SiteHeader {
  protected readonly i18n = injectAppI18n();
  protected readonly theme = inject(ThemeService);
  protected readonly title = SITE_TITLE;
  protected readonly username = AUTHOR_USERNAME;

  /** Each language in its own words, which is what a reader looks for. */
  protected readonly names: Record<Locale, string> = {
    es: 'Español',
    en: 'English',
    uk: 'Українська',
  };

  protected labelOf(locale: Locale): string {
    return this.i18n.t(`language.${locale}`);
  }

  /** Etyma turns this into a navigation to the same page, keeping its query and hash. */
  protected switchTo(locale: Locale): void {
    void this.i18n.setLocale(locale);
  }
}
