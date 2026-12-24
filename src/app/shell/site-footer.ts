import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LmnRssIcon } from 'lumen-icons/rss';

import { injectAppI18n } from '../i18n/i18n';
import {
  AUTHOR_GITHUB_URL,
  AUTHOR_MEDIUM_URL,
  AUTHOR_NAME,
  AUTHOR_PORTFOLIO_URL,
  AUTHOR_USERNAME,
} from '../site';

/** Lies under the page, which lifts like a curtain at the end (`.curtain` in styles.css). */
@Component({
  selector: 'app-site-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'site-footer', '(focusin)': 'uncover()' },
  imports: [RouterLink, LmnRssIcon],
  template: `
    <footer class="shell pt-14 pb-6">
      <div class="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-[1fr_auto_auto] sm:gap-x-20">
        <div class="max-sm:col-span-2">
          <p class="flex items-center gap-3 text-2xl font-bold tracking-tight">
            <span class="logo-mark size-10" aria-hidden="true"></span>
            &#64;{{ username }}
          </p>
          <p class="mt-3 max-w-[32ch]">{{ i18n.t('blog.latestDescription') }}</p>
        </div>

        <nav [attr.aria-label]="i18n.t('nav.menu')">
          <a class="footer-link" [routerLink]="i18n.path('/')">{{ i18n.t('nav.home') }}</a>
          <a class="footer-link" [routerLink]="i18n.path('/blog')">{{ i18n.t('nav.blog') }}</a>
          <a class="footer-link" href="/rss.xml"><lmn-rss [size]="16" /> RSS</a>
        </nav>

        <div>
          <a class="footer-link" target="_blank" rel="me noopener" [href]="portfolio">{{
            i18n.t('footer.portfolio')
          }}</a>
          <a class="footer-link" target="_blank" rel="me noopener" [href]="github">GitHub</a>
          <a class="footer-link" target="_blank" rel="me noopener" [href]="medium">{{
            i18n.t('footer.medium')
          }}</a>
        </div>
      </div>
      <p class="footer-rights">{{ i18n.t('footer.rights', { year, author }) }}</p>
    </footer>
  `,
})
export class SiteFooter {
  protected readonly i18n = injectAppI18n();
  protected readonly year = new Date().getFullYear();
  protected readonly author = AUTHOR_NAME;
  protected readonly username = AUTHOR_USERNAME;
  protected readonly portfolio = AUTHOR_PORTFOLIO_URL;
  protected readonly medium = AUTHOR_MEDIUM_URL;
  protected readonly github = AUTHOR_GITHUB_URL;

  /** The browser thinks a link under the page is already in view, so Tab would not reveal it. */
  protected uncover(): void {
    scrollTo({ top: document.documentElement.scrollHeight });
  }
}
