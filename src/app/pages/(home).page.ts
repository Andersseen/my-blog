import { injectLoad } from '@analogjs/router';
import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { VoltNativeButton } from '@voltui/components/quartz';
import { LmnArrowDownIcon } from 'lumen-icons/arrow-down';

import { CodeDrape } from '../home/code-drape';
import { LatestPosts } from '../home/latest-posts';
import { ProjectsSection } from '../home/projects-section';
import { TopicsSection } from '../home/topics-section';
import { injectAppI18n } from '../i18n/i18n';
import { SeoService } from '../seo/seo.service';
import { SITE_TITLE } from '../site';
import type { load } from './(home).server';

@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    VoltNativeButton,
    LmnArrowDownIcon,
    CodeDrape,
    LatestPosts,
    TopicsSection,
    ProjectsSection,
  ],
  template: `
    <section class="hero">
      <app-code-drape />
      <div class="shell relative">
        <h1 class="hero-title">{{ i18n.t('home.editorialPoint2') }}</h1>
        <p class="mt-5 text-lg sm:text-xl">{{ i18n.t('blog.latestDescription') }}</p>
        <a voltButton size="lg" class="mt-8 min-h-11 gap-2" href="{{ i18n.path('/') }}#latest">
          {{ i18n.t('blog.latestTitle') }}
          <lmn-arrow-down [size]="20" />
        </a>
      </div>
    </section>

    <section id="latest" class="scroll-mt-16 pt-16 sm:pt-24">
      <h2 class="sr-only">{{ i18n.t('blog.latestTitle') }}</h2>
      <app-latest-posts [posts]="data().posts" />
    </section>

    @if (data().topics.length) {
      <app-topics-section [heading]="data().titles.topics" [topics]="data().topics" />
    }

    @if (data().projects.length) {
      <app-projects-section [heading]="data().titles.projects" [projects]="data().projects" />
    }
  `,
})
export default class HomePage {
  protected readonly i18n = injectAppI18n();
  protected readonly data = toSignal(injectLoad<typeof load>(), { requireSync: true });

  constructor() {
    const seo = inject(SeoService);
    effect(() =>
      seo.set({ title: SITE_TITLE, description: this.i18n.t('meta.siteDescription'), path: '/' }),
    );
  }
}
