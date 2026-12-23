import { ChangeDetectionStrategy, Component } from '@angular/core';
import { VoltNativeButton } from '@voltui/components/quartz';
import { LmnRssIcon } from 'lumen-icons/rss';

import { injectAppI18n } from '../i18n/i18n';
import { AUTHOR_MEDIUM_URL, AUTHOR_NAME, AUTHOR_PORTFOLIO_URL } from '../site';

@Component({
  selector: 'app-site-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [VoltNativeButton, LmnRssIcon],
  template: `
    <footer class="border-t border-border">
      <div
        class="shell flex flex-col items-center justify-between gap-2 py-6 text-sm text-muted-foreground sm:flex-row"
      >
        <p>{{ i18n.t('footer.rights', { year, author }) }}</p>
        <div class="flex items-center">
          <a voltButton variant="link" class="h-11" target="_blank" rel="me noopener" [href]="portfolio">{{
            i18n.t('footer.portfolio')
          }}</a>
          <a voltButton variant="link" class="h-11" target="_blank" rel="me noopener" [href]="medium">{{
            i18n.t('footer.medium')
          }}</a>
          <a voltButton variant="link" class="h-11" href="/rss.xml">
            <lmn-rss [size]="14" />
            RSS
          </a>
        </div>
      </div>
    </footer>
  `,
})
export class SiteFooter {
  protected readonly i18n = injectAppI18n();
  protected readonly year = new Date().getFullYear();
  protected readonly author = AUTHOR_NAME;
  protected readonly portfolio = AUTHOR_PORTFOLIO_URL;
  protected readonly medium = AUTHOR_MEDIUM_URL;
}
