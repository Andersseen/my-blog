import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VoltNativeButton, VoltSwitch } from '@voltui/components/quartz';
import { MoveDragDirective } from 'angular-movement';
import { LmnArrowUpRightIcon } from 'lumen-icons/arrow-up-right';
import { LmnBeakerIcon } from 'lumen-icons/beaker';
import { LmnBoltIcon } from 'lumen-icons/bolt';
import { LmnCommandLineIcon } from 'lumen-icons/command-line';
import { LmnCubeIcon } from 'lumen-icons/cube';
import { LmnHeartIcon } from 'lumen-icons/heart';
import { LmnSparklesIcon } from 'lumen-icons/sparkles';

import type { PostSummary } from '../blog/models';
import { injectAppI18n } from '../i18n/i18n';
import { ThemeService } from '../theme/theme.service';

/**
 * The libraries this blog is made of: a line of the code it runs and what that line does, live.
 * Names and code need no translation; when a line of code here changes, so must its text.
 */
@Component({
  selector: 'app-specimens',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'specimens on-cover' },
  imports: [
    RouterLink,
    VoltNativeButton,
    VoltSwitch,
    MoveDragDirective,
    LmnArrowUpRightIcon,
    LmnBeakerIcon,
    LmnBoltIcon,
    LmnCommandLineIcon,
    LmnCubeIcon,
    LmnHeartIcon,
    LmnSparklesIcon,
  ],
  template: `
    <h2 class="text-3xl font-bold tracking-tight sm:text-4xl">{{ i18n.t('about.title') }}</h2>

    <ul class="mt-8">
      @for (library of libraries; track library.name) {
        <li class="specimen">
          <h3>
            <a class="specimen-name" target="_blank" rel="noopener" [href]="library.href">
              {{ library.name }}
              <lmn-arrow-up-right [size]="16" />
            </a>
          </h3>
          <code class="specimen-code">{{ library.code }}</code>
          <div class="specimen-result">
            @switch (library.name) {
              @case ('ForgeCMS') {
                @if (own(); as post) {
                  <a class="specimen-link" [routerLink]="i18n.path(post.href)">{{ post.title }}</a>
                }
              }
              @case ('Volt UI') {
                <volt-switch
                  [checked]="dark()"
                  [ariaLabel]="i18n.t('theme.dark')"
                  (checkedChange)="theme.toggle()"
                />
              }
              @case ('Angular Movement') {
                <span
                  class="specimen-drag"
                  aria-hidden="true"
                  [moveDrag]="true"
                  [moveDragSnapToOrigin]="true"
                >
                  <span class="logo-mark size-8"></span>
                </span>
              }
              @case ('Lumen Icons') {
                <span class="flex gap-4" aria-hidden="true">
                  <lmn-sparkles [size]="32" />
                  <lmn-bolt [size]="32" />
                  <lmn-beaker [size]="32" />
                  <lmn-cube [size]="32" />
                  <lmn-command-line [size]="32" />
                  <lmn-heart [size]="32" />
                </span>
              }
              @case ('Etyma') {
                <p class="w-full">{{ i18n.t('home.editorialPoint3') }}</p>
                @for (locale of i18n.locales; track locale) {
                  <button
                    voltButton
                    type="button"
                    size="sm"
                    class="min-h-11 min-w-11"
                    [variant]="locale === i18n.locale() ? 'solid' : 'outline'"
                    [attr.aria-pressed]="locale === i18n.locale()"
                    (click)="speak(locale)"
                  >
                    {{ labelOf(locale) }}
                  </button>
                }
              }
            }
          </div>
        </li>
      }
    </ul>
  `,
})
export class Specimens {
  readonly own = input<PostSummary>();

  protected readonly i18n = injectAppI18n();
  protected readonly theme = inject(ThemeService);
  protected readonly dark = computed(() => this.theme.theme() === 'dark');

  protected readonly libraries = [
    {
      name: 'ForgeCMS',
      href: 'https://github.com/Andersseen/ForgeCMS',
      code: "runtime.find({ collection: 'posts' })",
    },
    {
      name: 'Volt UI',
      href: 'https://github.com/Andersseen/volt-ui',
      code: '<volt-switch [checked]="dark()" />',
    },
    {
      name: 'Angular Movement',
      href: 'https://github.com/Andersseen/angular-movement',
      code: '<span [moveDrag]="true">',
    },
    {
      name: 'Lumen Icons',
      href: 'https://www.npmjs.com/package/lumen-icons',
      code: '<lmn-sparkles [size]="32" />',
    },
    {
      name: 'Etyma',
      href: 'https://github.com/Andersseen/etyma',
      code: "i18n.t('home.editorialPoint3')",
    },
  ] as const;

  protected labelOf(locale: 'es' | 'en' | 'uk'): string {
    return this.i18n.t(`language.${locale}`);
  }

  /** Stays in place, to see the text change: the router goes to the top after each navigation. */
  protected async speak(locale: 'es' | 'en' | 'uk'): Promise<void> {
    const top = scrollY;
    await this.i18n.setLocale(locale);
    setTimeout(() => scrollTo({ top, behavior: 'instant' }));
  }
}
