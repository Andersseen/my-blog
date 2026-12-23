import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { VoltCard } from '@voltui/components/quartz';
import { MoveHoverDirective } from 'angular-movement';

import { mediumSrcset } from './medium-images';
import type { PostSummary } from './models';
import { PostLink } from './post-link';
import { PostMeta } from './post-meta';

/** Cover on top, text below. */
@Component({
  selector: 'app-post-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block h-full' },
  imports: [VoltCard, MoveHoverDirective, PostLink, PostMeta],
  template: `
    <app-post-link class="h-full" [post]="post()" moveWhileHover="lift">
      <volt-card class="flex h-full flex-col overflow-hidden">
        @if (post().image; as image) {
          <img
            [src]="image"
            [attr.srcset]="srcset(image)"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
            alt=""
            loading="lazy"
            decoding="async"
            width="640"
            height="360"
            class="cover aspect-video w-full object-cover"
          />
        }
        <div class="flex flex-1 flex-col justify-between gap-4 p-5">
          <h3 class="text-lg leading-snug font-bold tracking-tight text-pretty">{{ post().title }}</h3>
          <app-post-meta [post]="post()" />
        </div>
      </volt-card>
    </app-post-link>
  `,
})
export class PostCard {
  readonly post = input.required<PostSummary>();
  protected readonly srcset = mediumSrcset;
}
