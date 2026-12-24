import { COVERS } from '../../app/blog/medium-images';
import type { PostSummary } from '../../app/blog/models';
import type { BlogRuntime } from '../cms/runtime';

const FEED_URL = 'https://medium.com/feed/@andriipap';
const CDN = 'https://cdn-images-1.medium.com/';
const FRESH_MS = 30 * 60 * 1000;
const TIMEOUT_MS = 4000;

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

const decode = (text: string): string =>
  text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
    if (!entity.startsWith('#')) return ENTITIES[entity.toLowerCase()] ?? match;
    const hex = entity[1]?.toLowerCase() === 'x';
    const code = parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
  });

/** Content of the first `<tag>`, unwrapped from CDATA. */
function tag(xml: string, name: string): string {
  const raw = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`))?.[1] ?? '';
  const cdata = raw.match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/)?.[1];
  return cdata ?? decode(raw);
}

function coverOf(html: string): string | null {
  const src = html.match(/<figure[^>]*>[\s\S]*?<img[^>]+src=["']([^"']+)["']/i)?.[1];
  return src?.startsWith(CDN) ? src.replace(/\/max\/\d+\//, '/max/1024/') : null;
}

function excerptOf(html: string): string {
  const paragraph = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? '';
  const text = decode(paragraph.replace(/<[^>]+>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > 160 ? `${text.slice(0, 160).trimEnd()}…` : text;
}

/** Parsed by hand: `rss-parser` needs Node and Workers have no `DOMParser`. */
export function parseMediumFeed(xml: string): PostSummary[] {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].flatMap(([, item = '']) => {
    const title = tag(item, 'title').trim();
    const href = tag(item, 'link').trim();
    const published = new Date(tag(item, 'pubDate'));
    if (!title || !href.startsWith('https://') || Number.isNaN(published.getTime())) return [];
    const html = tag(item, 'content:encoded');
    return [
      {
        id: tag(item, 'guid').trim() || href,
        title: decode(title),
        description: excerptOf(html),
        publishedAt: published.toISOString(),
        image: coverOf(html),
        href,
        external: true,
        tags: [...item.matchAll(/<category>([\s\S]*?)<\/category>/g)].map(([match]) =>
          tag(match, 'category').trim(),
        ),
      },
    ];
  });
}

/** With covers that point here instead of to Medium. */
export async function mediumPosts(runtime: BlogRuntime): Promise<PostSummary[]> {
  return (await feedItems(runtime)).map(post => ({
    ...post,
    image: post.image?.replace(CDN, COVERS) ?? null,
  }));
}

/** Where a cover comes from, or null unless it belongs to one of the articles. */
export async function coverSource(runtime: BlogRuntime, path: string): Promise<string | null> {
  const largest = CDN + path.replace(/^max\/(?:320|640)\//, 'max/1024/');
  const known = (await feedItems(runtime)).some(({ image }) => image === largest);
  return known ? CDN + path : null;
}

/**
 * Articles published on Medium. The last good answer is kept in the database: it is served as is for
 * half an hour, and for as long as Medium does not answer.
 */
async function feedItems(runtime: BlogRuntime): Promise<PostSummary[]> {
  const saved = await runtime.getGlobalDocument({ global: 'medium_feed' });
  const items = Array.isArray(saved?.['items']) ? (saved['items'] as PostSummary[]) : [];
  const checkedAt = Date.parse(String(saved?.['checkedAt'] ?? ''));
  if (Date.now() - checkedAt < FRESH_MS) return items;

  let latest = items;
  try {
    const response = await fetch(FEED_URL, {
      headers: { accept: 'application/rss+xml, application/xml' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`Medium answered ${response.status}`);
    const parsed = parseMediumFeed(await response.text());
    if (parsed.length > 0) latest = parsed;
  } catch (error) {
    console.warn('Medium feed not refreshed:', error);
  }

  // Also after a failure, so that a Medium outage does not slow every request down.
  await runtime
    .updateGlobalDocument({
      global: 'medium_feed',
      data: { items: latest, checkedAt: new Date().toISOString() },
    })
    .catch((error: unknown) => console.warn('Medium feed not saved:', error));
  return latest;
}
