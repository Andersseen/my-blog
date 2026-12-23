import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { VoltBadge } from '@voltui/components/quartz';
import { LmnArrowUpRightIcon } from 'lumen-icons/arrow-up-right';

import { injectAppI18n } from '../i18n/i18n';
import { formatDate } from './format-date';
import type { PostSummary } from './models';

/** Date of an article and, when it opens on Medium, a badge that says so. */
@Component({
  selector: 'app-post-meta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-wrap items-center gap-2 text-sm text-muted-foreground' },
  imports: [VoltBadge, LmnArrowUpRightIcon],
  template: `
    <time [attr.datetime]="post().publishedAt">{{ date() }}</time>
    @if (post().external) {
      <volt-badge variant="outline" class="gap-1">
        {{ i18n.t('footer.medium') }}
        <lmn-arrow-up-right [size]="12" />
      </volt-badge>
    }
  `,
})
export class PostMeta {
  readonly post = input.required<PostSummary>();
  protected readonly i18n = injectAppI18n();
  protected readonly date = computed(() => formatDate(this.post().publishedAt, this.i18n.locale()));
}
