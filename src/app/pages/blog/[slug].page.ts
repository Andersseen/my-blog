import { injectLoad } from '@analogjs/router';
import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import {
  VoltBreadcrumbs,
  VoltBreadcrumbItem,
  VoltBreadcrumbList,
  VoltBreadcrumbPage,
  VoltBreadcrumbSeparator,
  VoltNativeBreadcrumbLink,
} from '@voltui/components/quartz';

import { formatDate } from '../../blog/format-date';
import { PostBody } from '../../blog/post-body';
import { PostMeta } from '../../blog/post-meta';
import { injectAppI18n } from '../../i18n/i18n';
import { SeoService } from '../../seo/seo.service';
import { NotFound } from '../../shell/not-found';
import { SITE_TITLE } from '../../site';
import type { load } from './[slug].server';

@Component({
  selector: 'app-post-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    VoltBreadcrumbs,
    VoltBreadcrumbItem,
    VoltBreadcrumbList,
    VoltBreadcrumbPage,
    VoltBreadcrumbSeparator,
    VoltNativeBreadcrumbLink,
    PostBody,
    PostMeta,
    NotFound,
  ],
  template: `
    @if (post(); as post) {
      <article class="mx-auto max-w-3xl">
        <volt-breadcrumbs>
          <volt-breadcrumb-list>
            <volt-breadcrumb-item>
              <a voltBreadcrumbLink [routerLink]="i18n.path('/')">{{ i18n.t('nav.home') }}</a>
            </volt-breadcrumb-item>
            <volt-breadcrumb-separator />
            <volt-breadcrumb-item>
              <a voltBreadcrumbLink [routerLink]="i18n.path('/blog')">{{ i18n.t('nav.blog') }}</a>
            </volt-breadcrumb-item>
            <volt-breadcrumb-separator />
            <volt-breadcrumb-item>
              <volt-breadcrumb-page>{{ post.title }}</volt-breadcrumb-page>
            </volt-breadcrumb-item>
          </volt-breadcrumb-list>
        </volt-breadcrumbs>

        <header class="mt-8 mb-8 flex flex-col gap-4">
          <h1 class="text-4xl leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl">
            {{ post.title }}
          </h1>
          <p class="text-lg text-muted-foreground">{{ post.description }}</p>
          <div class="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <app-post-meta [post]="post" />
            @if (post.revisedAt; as revisedAt) {
              <p>
                {{ i18n.t('blogPost.updatedOn') }}
                <time [attr.datetime]="revisedAt">{{ date(revisedAt) }}</time>
              </p>
            }
          </div>
        </header>

        @if (post.image; as image) {
          <img
            [src]="image"
            [alt]="i18n.t('blog.heroImageAlt', { title: post.title })"
            width="1200"
            height="600"
            fetchpriority="high"
            class="mb-10 aspect-2/1 w-full rounded-xl object-cover"
          />
        }
        <app-post-body [blocks]="post.blocks" [images]="post.images" />
      </article>
    } @else {
      <app-not-found />
    }
  `,
})
export default class PostPage {
  protected readonly i18n = injectAppI18n();
  private readonly data = toSignal(injectLoad<typeof load>(), { requireSync: true });
  protected readonly post = computed(() => this.data().post);

  constructor() {
    const seo = inject(SeoService);
    effect(() => {
      const post = this.post();
      if (!post) return;
      seo.set({
        title: `${post.title} | ${SITE_TITLE}`,
        description: post.description,
        path: post.href,
        image: post.image,
        article: { publishedAt: post.publishedAt, revisedAt: post.revisedAt },
      });
    });
  }

  protected date(iso: string): string {
    return formatDate(iso, this.i18n.locale());
  }
}
