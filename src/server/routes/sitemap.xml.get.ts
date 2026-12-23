import { defineEventHandler, setResponseHeaders } from 'h3';

import { I18N_PROJECT } from '../../app/i18n/project';
import { escapeXml, localizedUrl } from '../blog/i18n-urls';
import { ownPosts } from '../blog/posts';
import { getRuntime } from '../cms/runtime';

/** One entry per page and language, each listing its translations. */
export default defineEventHandler(async event => {
  const posts = await ownPosts(await getRuntime(event));
  const paths = ['/', '/blog', ...posts.map(post => post.href)];
  const urls = paths.flatMap(path => {
    const alternates = I18N_PROJECT.locales
      .map(
        locale =>
          `<xhtml:link rel="alternate" hreflang="${locale}" href="${escapeXml(localizedUrl(path, locale))}"/>`,
      )
      .join('');
    return I18N_PROJECT.locales.map(
      locale => `<url><loc>${escapeXml(localizedUrl(path, locale))}</loc>${alternates}</url>`,
    );
  });
  setResponseHeaders(event, {
    'content-type': 'application/xml; charset=utf-8',
    'cache-control': 'public, max-age=600',
  });
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>`;
});
