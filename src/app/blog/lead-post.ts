import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { VoltCard } from '@voltui/components/quartz';
import { MoveHoverDirective, MoveTapDirective } from 'angular-movement';

import { mediumSrcset } from './medium-images';
import type { PostSummary } from './models';
import { PostLink } from './post-link';
import { PostMeta } from './post-meta';

/**
 * The newest article, on the home page's cover. The only picture in colour at rest, and kept near
 * 480 px wide: Medium's covers are GIFs of that size.
 */
@Component({
  selector: 'app-lead-post',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'relative block' },
  imports: [VoltCard, MoveHoverDirective, MoveTapDirective, PostLink, PostMeta],
  template: `
    <app-post-link class="on-cover" [post]="post()" moveWhileHover="lift" moveWhileTap="press">
      <volt-card
        [class]="'grid overflow-hidden shadow-cover ' + (post().image ? 'sm:grid-cols-[3fr_2fr]' : '')"
      >
        @if (post().image; as image) {
          <img
            [src]="image"
            [attr.srcset]="srcset(image)"
            sizes="(max-width: 640px) 100vw, 480px"
            alt=""
            fetchpriority="high"
            decoding="async"
            width="480"
            height="400"
            class="aspect-video size-full object-cover sm:aspect-auto sm:min-h-100"
          />
        }
        <div class="flex flex-col justify-end gap-3 p-6">
          <app-post-meta [post]="post()" />
          <h2 class="text-2xl leading-[1.15] font-bold tracking-tight text-balance">
            {{ post().title }}
          </h2>
          @if (post().description) {
            <p class="line-clamp-4 text-muted-foreground">{{ post().description }}</p>
          }
        </div>
      </volt-card>
    </app-post-link>
  `,
})
export class LeadPost {
  readonly post = input.required<PostSummary>();
  protected readonly srcset = mediumSrcset;
}
