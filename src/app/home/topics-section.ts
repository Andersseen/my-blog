import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { LmnArrowUpRightIcon } from 'lumen-icons/arrow-up-right';

import { injectLocalized } from './localized';
import type { Localized, Topic } from './models';
import { TopicMotif } from './topic-motif';

const ROW = 3;

/**
 * What the blog is about, as a bento grid. One card is always open: the mouse, a tap or the keyboard
 * moves it. The open card grows, its drawing moves and its articles appear.
 */
@Component({
  selector: 'app-topics-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LmnArrowUpRightIcon, TopicMotif],
  template: `
    <section class="topics">
      <h2 class="text-4xl font-bold tracking-tight sm:text-5xl">{{ inLanguage(heading()) }}</h2>
      <div class="topics-grid">
        @for (row of rows(); track $index) {
          <ul class="topics-row" [class.topics-row-open]="isOpen(row)">
            @for (topic of row; track topic.id) {
              <li
                class="topic"
                [class.topic-open]="topic === open()"
                (pointerenter)="hover($event, topic)"
              >
                @if (topic.motif; as motif) {
                  <app-topic-motif [motif]="motif" />
                }
                <h3 class="topic-name">
                  <button
                    type="button"
                    class="topic-button"
                    [attr.aria-expanded]="topic === open()"
                    [attr.aria-controls]="'topic-' + topic.id"
                    (click)="chosen.set(topic.id)"
                    (focus)="chosen.set(topic.id)"
                  >
                    {{ topic.name }}
                  </button>
                </h3>
                <div class="topic-panel" [id]="'topic-' + topic.id">
                  <div class="topic-content">
                    <p>{{ inLanguage(topic.summary) }}</p>
                    @if (topic.articles.length) {
                      <ul class="topic-articles">
                        @for (article of topic.articles; track article.href) {
                          <li>
                            <a target="_blank" rel="noopener" [href]="article.href">
                              <span class="line-clamp-1">{{ article.title }}</span>
                              <lmn-arrow-up-right [size]="16" />
                            </a>
                          </li>
                        }
                      </ul>
                    }
                  </div>
                </div>
              </li>
            }
          </ul>
        }
      </div>
    </section>
  `,
})
export class TopicsSection {
  readonly heading = input.required<Localized>();
  readonly topics = input.required<readonly Topic[]>();
  protected readonly inLanguage = injectLocalized();
  protected readonly chosen = signal<string | null>(null);
  protected readonly open = computed(
    () => this.topics().find(({ id }) => id === this.chosen()) ?? this.topics()[0],
  );
  protected readonly rows = computed(() => {
    const topics = this.topics();
    return Array.from({ length: Math.ceil(topics.length / ROW) }, (_, row) =>
      topics.slice(row * ROW, (row + 1) * ROW),
    );
  });

  protected isOpen(row: readonly Topic[]): boolean {
    return row.some(topic => topic === this.open());
  }

  /** A finger also "enters" a card, just before the tap that opens it. */
  protected hover(event: PointerEvent, topic: Topic): void {
    if (event.pointerType === 'mouse') this.chosen.set(topic.id);
  }
}
