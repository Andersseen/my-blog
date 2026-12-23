import { defineEventHandler, setResponseHeaders } from 'h3';

import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '../../app/site';
import { escapeXml } from '../blog/i18n-urls';
import { allPosts } from '../blog/posts';
import { getRuntime } from '../cms/runtime';

export default defineEventHandler(async event => {
  const items = (await allPosts(await getRuntime(event))).map(post => {
    const link = escapeXml(post.external ? post.href : `${SITE_URL}${post.href}`);
    return `<item><title>${escapeXml(post.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><description>${escapeXml(post.description)}</description><pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate></item>`;
  });
  setResponseHeaders(event, {
    'content-type': 'application/rss+xml; charset=utf-8',
    'cache-control': 'public, max-age=600',
    'x-robots-tag': 'noindex, follow',
  });
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${SITE_TITLE}</title><description>${escapeXml(SITE_DESCRIPTION)}</description><link>${SITE_URL}/</link>${items.join('')}</channel></rss>`;
});
