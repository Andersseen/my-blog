import { injectLoad } from '@analogjs/router';
import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { VoltInput } from '@voltui/components/quartz';
import { LmnSearchIcon } from 'lumen-icons/search';

import { PostGrid } from '../../blog/post-grid';
import { searchPosts } from '../../blog/search';
import { injectAppI18n } from '../../i18n/i18n';
import { SeoService } from '../../seo/seo.service';
import { SITE_TITLE } from '../../site';
import type { load } from './index.server';

@Component({
  selector: 'app-blog-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [VoltInput, LmnSearchIcon, PostGrid],
  template: `
    <header class="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 class="text-4xl font-bold tracking-tight sm:text-5xl">{{ i18n.t('blog.latestTitle') }}</h1>
        <p class="mt-2 text-lg text-muted-foreground">{{ i18n.t('blog.latestDescription') }}</p>
      </div>
      <div role="search" class="relative w-full md:max-w-sm">
        <lmn-search
          [size]="20"
          class="pointer-events-none absolute top-1/2 left-3.5 z-10 -translate-y-1/2 text-muted-foreground"
        />
        <volt-input
          type="search"
          class="h-11 pl-10"
          [aria-label]="i18n.t('nav.search')"
          [placeholder]="i18n.t('nav.searchPlaceholder')"
          [(value)]="query"
        />
      </div>
    </header>

    <app-post-grid [posts]="results()" />
    <p role="status" class="text-lg text-muted-foreground">
      @if (results().length === 0) {
        {{ i18n.t('error.notFoundDescription') }}
      }
    </p>
  `,
})
export default class BlogPage {
  protected readonly i18n = injectAppI18n();
  private readonly data = toSignal(injectLoad<typeof load>(), { requireSync: true });
  protected readonly query = signal('');
  protected readonly results = computed(() => searchPosts(this.data().posts, this.query()));

  constructor() {
    // Hydration empties the field, so what was typed before it is read here and put back after.
    const typed = inject(DOCUMENT).querySelector<HTMLInputElement>('input[type=search]')?.value;
    afterNextRender(() => {
      if (typed) this.query.set(typed);
    });

    const seo = inject(SeoService);
    effect(() =>
      seo.set({
        title: `${this.i18n.t('meta.blogTitle')} | ${SITE_TITLE}`,
        description: this.i18n.t('meta.blogDescription'),
        path: '/blog',
      }),
    );
  }
}
