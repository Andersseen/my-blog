import { injectLoad } from '@analogjs/router';
import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { VoltCard, VoltNativeButton } from '@voltui/components/quartz';
import { MoveInViewDirective } from 'angular-movement';

import { PostCard } from '../blog/post-card';
import { injectAppI18n } from '../i18n/i18n';
import { SeoService } from '../seo/seo.service';
import { SITE_TITLE } from '../site';
import type { load } from './(home).server';

@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, VoltCard, VoltNativeButton, MoveInViewDirective, PostCard],
  template: `
    <section class="grid gap-5 md:grid-cols-3">
      <volt-card class="flex flex-col justify-center gap-6 p-6 sm:p-10 md:col-span-2">
        <h1 class="text-3xl leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl">
          {{ i18n.t('home.headline') }}
        </h1>
        <p class="max-w-prose text-lg text-muted-foreground">{{ i18n.t('home.description') }}</p>
        <a voltButton size="lg" class="min-h-11 self-start" [routerLink]="i18n.path('/blog')">{{
          i18n.t('nav.blog')
        }}</a>
      </volt-card>

      <volt-card class="p-6 sm:p-8">
        <h2 class="text-xl font-bold tracking-tight">{{ i18n.t('home.editorialTitle') }}</h2>
        <ul class="mt-4 divide-y divide-border">
          @for (point of editorial(); track $index) {
            <li class="py-3">{{ point }}</li>
          }
        </ul>
      </volt-card>
    </section>

    @if (posts().length) {
      <section class="mt-14">
        <div class="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 class="text-2xl font-bold tracking-tight">{{ i18n.t('blog.latestTitle') }}</h2>
            <p class="text-muted-foreground">{{ i18n.t('blog.latestDescription') }}</p>
          </div>
          <a voltButton variant="outline" class="min-h-11" [routerLink]="i18n.path('/blog')">{{
            i18n.t('nav.blog')
          }}</a>
        </div>
        <ul class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          @for (post of posts(); track post.id) {
            <li moveInView="fade-up" [moveDelay]="$index * 60">
              <app-post-card [post]="post" />
            </li>
          }
        </ul>
      </section>
    }
  `,
})
export default class HomePage {
  protected readonly i18n = injectAppI18n();
  private readonly data = toSignal(injectLoad<typeof load>(), { requireSync: true });
  protected readonly posts = computed(() => this.data().posts);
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
