import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';

import { mediumSrcset } from '../blog/medium-images';
import type { PostSummary } from '../blog/models';
import { PostLink } from '../blog/post-link';
import { PostMeta } from '../blog/post-meta';

/** Milliseconds without scrolling that count as having stopped. */
const REST = 140;

/**
 * The newest articles as a list of large titles. On wide screens one picture stays beside them and
 * changes with the title in the middle of the screen. It holds still while the list scrolls and, once
 * the reader stops, slides level with its title. On narrow screens each title carries its own.
 */
@Component({
  selector: 'app-latest-posts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid gap-x-16 lg:grid-cols-[minmax(0,1fr)_30rem]' },
  imports: [PostLink, PostMeta],
  template: `
    <ol>
      @for (post of posts(); track post.id; let index = $index) {
        <li
          #row
          class="latest-row"
          [class.latest-active]="index === active()"
          (pointermove)="pick(index)"
          (focusin)="pick(index)"
        >
          <app-post-link [post]="post">
            @if (post.image; as image) {
              <img
                [src]="image"
                [attr.srcset]="srcset(image)"
                sizes="100vw"
                alt=""
                loading="lazy"
                decoding="async"
                width="480"
                height="270"
                class="mb-5 aspect-video w-full rounded-2xl object-cover lg:hidden"
              />
            }
            <app-post-meta [post]="post" />
            <h3 class="latest-title">{{ post.title }}</h3>
            @if (post.description) {
              <p class="mt-4 line-clamp-2 max-w-[55ch] text-muted-foreground">{{ post.description }}</p>
            }
          </app-post-link>
        </li>
      }
    </ol>

    <div class="max-lg:hidden" aria-hidden="true">
      <div #stage class="latest-stage">
        <div class="latest-frame" [style.translate]="'0 ' + shift() + 'px'">
        @for (post of posts(); track post.id; let index = $index) {
          @if (post.image && index <= loaded()) {
            <img
              [src]="post.image"
              [attr.srcset]="srcset(post.image)"
              sizes="480px"
              alt=""
              loading="lazy"
              decoding="async"
              [class.latest-shown]="index === active()"
            />
          }
        }
        </div>
      </div>
    </div>
  `,
})
export class LatestPosts {
  readonly posts = input.required<readonly PostSummary[]>();
  protected readonly srcset = mediumSrcset;
  protected readonly active = signal(0);
  /** How far the picture is from where the screen holds it to where its title is. */
  protected readonly shift = signal(0);
  private readonly rows = viewChildren<ElementRef<HTMLElement>>('row');
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private rest: ReturnType<typeof setTimeout> | undefined;

  /** Pictures are heavy GIFs: only those already reached and the next one are fetched. */
  protected readonly loaded = computed<number>(() => Math.max(this.reached(), this.active()) + 1);
  private readonly reached = signal(0);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const rows = this.rows().map(row => row.nativeElement);
      const middle = new IntersectionObserver(
        entries => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const index = rows.indexOf(entry.target as HTMLElement);
            this.active.set(index);
            this.reached.update(reached => Math.max(reached, index));
          }
        },
        { rootMargin: '-50% 0px -50% 0px' },
      );
      rows.forEach(row => middle.observe(row));

      const hold = () => {
        this.shift.set(0);
        clearTimeout(this.rest);
        this.rest = setTimeout(() => {
          this.rest = undefined;
          this.level();
        }, REST);
      };
      addEventListener('scroll', hold, { passive: true });
      addEventListener('resize', hold);
      hold();

      destroyRef.onDestroy(() => {
        middle.disconnect();
        clearTimeout(this.rest);
        removeEventListener('scroll', hold);
        removeEventListener('resize', hold);
      });
    });
  }

  /** Under the mouse or focused. Not while scrolling: rows passing the mouse are not a choice. */
  protected pick(index: number): void {
    if (this.rest || index === this.active()) return;
    this.active.set(index);
    this.level();
  }

  private level(): void {
    const row = this.rows()[this.active()]?.nativeElement.getBoundingClientRect();
    const stage = this.stage().nativeElement.getBoundingClientRect();
    if (row) this.shift.set(Math.round(row.top + row.height / 2 - stage.top - stage.height / 2));
  }
}
