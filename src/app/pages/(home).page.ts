import { injectLoad } from '@analogjs/router';
import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { VoltNativeButton } from '@voltui/components/quartz';
import { MoveScrollDirective } from 'angular-movement';

import { LeadPost } from '../blog/lead-post';
import { PostGrid } from '../blog/post-grid';
import { injectAppI18n } from '../i18n/i18n';
import { SeoService } from '../seo/seo.service';
import { AUTHOR_NAME, SITE_TITLE } from '../site';
import type { load } from './(home).server';

/** Laid out like a magazine cover: the name is the masthead and the newest article sits over it. */
@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, VoltNativeButton, MoveScrollDirective, LeadPost, PostGrid],
  template: `
    <div class="masthead" [moveScroll]="undefined" #scroll="moveScroll" [moveScrollOffset]="['0 0', '1 0']">
      <!-- Scrolls slower than the page, so the article slides over it. -->
      <h1 class="masthead-name" [style.translate]="'0 ' + scroll.progress() * 45 + '%'">
        {{ author }}
      </h1>
    </div>

    <div class="grid gap-x-10 gap-y-8 lg:grid-cols-12">
      @if (lead(); as post) {
        <app-lead-post class="masthead-overlap lg:col-span-8 lg:col-start-5" [post]="post" />
      }
      <div class="flex flex-col items-start gap-6 lg:col-span-4 lg:col-start-1 lg:row-start-1 lg:pt-8">
        <p class="text-2xl leading-snug font-bold tracking-tight text-pretty">
          {{ i18n.t('meta.siteDescription') }}
        </p>
        <a voltButton size="lg" class="min-h-11" [routerLink]="i18n.path('/blog')">{{
          i18n.t('nav.blog')
        }}</a>
      </div>
    </div>

    @if (rest().length) {
      <section class="mt-16 sm:mt-20">
        <h2 class="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">
          {{ i18n.t('blog.latestTitle') }}
        </h2>
        <app-post-grid [posts]="rest()" [headingLevel]="3" />
      </section>
    }

    <section class="mt-16 grid gap-x-10 gap-y-4 sm:mt-20 lg:grid-cols-12">
      <h2 class="text-3xl font-bold tracking-tight sm:text-4xl lg:col-span-4">
        {{ i18n.t('home.editorialTitle') }}
      </h2>
      <ul class="divide-y divide-border border-y border-border text-xl lg:col-span-8">
        @for (point of editorial(); track $index) {
          <li class="py-4 text-pretty">{{ point }}</li>
        }
      </ul>
    </section>
  `,
})
export default class HomePage {
  protected readonly i18n = injectAppI18n();
  private readonly data = toSignal(injectLoad<typeof load>(), { requireSync: true });
  protected readonly lead = computed(() => this.data().posts[0]);
  protected readonly rest = computed(() => this.data().posts.slice(1));
  protected readonly author = AUTHOR_NAME;
  protected readonly editorial = computed(() => [
    this.i18n.t('home.editorialPoint1'),
    this.i18n.t('home.editorialPoint2'),
    this.i18n.t('home.editorialPoint3'),
    this.i18n.t('home.editorialPoint4'),
  ]);

  constructor() {
    const seo = inject(SeoService);
    effect(() =>
      seo.set({ title: SITE_TITLE, description: this.i18n.t('meta.siteDescription'), path: '/' }),
    );
  }
}
