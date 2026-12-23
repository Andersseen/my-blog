import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { VoltCard } from '@voltui/components/quartz';
import { MoveHoverDirective } from 'angular-movement';

import {
  generatePostGroups,
  getLayoutClasses,
  getPostClasses,
  getTitleSize,
  shouldShowDescription,
} from './bento-layout';
import { mediumSrcset } from './medium-images';
import type { PostSummary } from './models';
import { PostLink } from './post-link';
import { PostMeta } from './post-meta';

/** The bento grid of the blog index. `bento-layout.ts` picks shapes that always close the rectangle. */
@Component({
  selector: 'app-post-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-5' },
  imports: [VoltCard, MoveHoverDirective, PostLink, PostMeta],
  template: `
    @for (group of groups(); track $index; let first = $first) {
      <div [class]="layoutClasses(group.layout)" [attr.data-layout]="group.layout">
        @for (post of group.posts; track post.id) {
          <app-post-link
            [class]="'on-cover ' + postClasses(group.layout, $index, group.posts.length)"
            [post]="post"
            moveWhileHover="lift"
          >
            <volt-card class="relative isolate flex h-full flex-col max-md:min-h-56 justify-end overflow-hidden">
              @if (post.image; as image) {
                <img
                  [src]="image"
                  [attr.srcset]="srcset(image)"
                  [attr.sizes]="$index < 2 ? '(max-width: 768px) 100vw, 60vw' : '(max-width: 768px) 100vw, 33vw'"
                  alt=""
                  [attr.loading]="first && $first ? 'eager' : 'lazy'"
                  [attr.fetchpriority]="first && $first ? 'high' : null"
                  decoding="async"
                  class="cover absolute inset-0 -z-20 size-full object-cover"
                />
              }
              <div [class]="'flex flex-col gap-2 p-5 md:p-6 ' + (post.image ? 'cover-scrim pt-20 md:pt-20' : '')">
                <app-post-meta [post]="post" />
                <h2
                  [attr.aria-level]="headingLevel()"
                  [class]="'leading-tight font-bold tracking-tight text-pretty ' + titleSize(group.layout, $index)">
                  {{ post.title }}
                </h2>
                @if (post.description && showsDescription(group.layout, $index)) {
                  <p class="line-clamp-2 max-w-prose">{{ post.description }}</p>
                }
              </div>
            </volt-card>
          </app-post-link>
        }
      </div>
    }
  `,
})
export class PostGrid {
  readonly posts = input.required<readonly PostSummary[]>();
  readonly headingLevel = input<2 | 3>(2);
  protected readonly groups = computed(() => generatePostGroups(this.posts()));
  protected readonly layoutClasses = getLayoutClasses;
  protected readonly postClasses = getPostClasses;
  protected readonly titleSize = getTitleSize;
  protected readonly showsDescription = shouldShowDescription;
  protected readonly srcset = mediumSrcset;
}
