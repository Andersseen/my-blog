import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

import { injectAppI18n } from '../i18n/i18n';
import {
  AUTHOR_GITHUB_URL,
  AUTHOR_MEDIUM_URL,
  AUTHOR_NAME,
  AUTHOR_PORTFOLIO_URL,
  AUTHOR_USERNAME,
  SITE_TITLE,
  SITE_URL,
} from '../site';

export interface PageSeo {
  title: string;
  description: string;
  /** Logical path of the page, without language prefix. */
  path: string;
  image?: string | null;
  noindex?: boolean;
  article?: { publishedAt: string; revisedAt: string | null };
}

const OG_LOCALES = { es: 'es_ES', en: 'en_US', uk: 'uk_UA' } as const;
const JSON_LD_ID = 'structured-data';
const PERSON = { '@id': `${SITE_URL}/#person` };

/**
 * Title, description, Open Graph, Twitter and JSON-LD. Canonical, `hreflang` and `<html lang>` are
 * Etyma's (`provideEtymaAnalog`).
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly i18n = injectAppI18n();

  set(page: PageSeo): void {
    const locale = this.i18n.locale();
    const url = new URL(this.i18n.path(page.path), SITE_URL).href;
    const image = new URL(page.image ?? '/social-card-default.svg', SITE_URL).href;

    this.title.setTitle(page.title);
    this.named('description', page.description);
    this.named(
      'robots',
      page.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large',
    );
    this.named('author', AUTHOR_NAME);
    this.named('twitter:card', 'summary_large_image');
    this.named('twitter:creator', `@${AUTHOR_USERNAME}`);
    this.property('og:type', page.article ? 'article' : 'website');
    this.property('og:site_name', SITE_TITLE);
    this.property('og:locale', OG_LOCALES[locale]);
    this.property('og:url', url);
    this.property('og:title', page.title);
    this.property('og:description', page.description);
    this.property('og:image', image);
    this.jsonLd(page, url, image, locale);
  }

  private named(name: string, content: string): void {
    this.meta.updateTag({ name, content });
  }

  private property(property: string, content: string): void {
    this.meta.updateTag({ property, content });
  }

  private jsonLd(page: PageSeo, url: string, image: string, locale: string): void {
    const graph: object[] = [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_TITLE,
        inLanguage: locale,
        publisher: PERSON,
      },
      {
        '@type': 'Person',
        ...PERSON,
        name: AUTHOR_NAME,
        url: AUTHOR_PORTFOLIO_URL,
        sameAs: [AUTHOR_PORTFOLIO_URL, AUTHOR_MEDIUM_URL, AUTHOR_GITHUB_URL],
      },
    ];
    if (page.article) {
      const absolute = (path: '/' | '/blog') => new URL(this.i18n.path(path), SITE_URL).href;
      const crumb = (position: number, name: string, item: string) => ({
        '@type': 'ListItem',
        position,
        name,
        item,
      });
      graph.push(
        {
          '@type': 'BlogPosting',
          headline: page.title,
          description: page.description,
          image,
          datePublished: page.article.publishedAt,
          dateModified: page.article.revisedAt ?? page.article.publishedAt,
          author: PERSON,
          publisher: PERSON,
          mainEntityOfPage: url,
          inLanguage: locale,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            crumb(1, this.i18n.t('nav.home'), absolute('/')),
            crumb(2, this.i18n.t('nav.blog'), absolute('/blog')),
            crumb(3, page.title, url),
          ],
        },
      );
    }

    let script = this.document.getElementById(JSON_LD_ID);
    if (!script) {
      script = this.document.createElement('script');
      script.id = JSON_LD_ID;
      script.setAttribute('type', 'application/ld+json');
      this.document.head.appendChild(script);
    }
    // `<` is escaped so that no text can close the element early.
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    }).replaceAll('<', '\\u003c');
  }
}
