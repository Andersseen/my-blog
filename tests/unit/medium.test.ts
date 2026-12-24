import { afterEach, describe, expect, it, vi } from 'vitest';

import { isGif, mediumSrcset } from '../../src/app/blog/medium-images';
import { coverSource, mediumPosts, parseMediumFeed } from '../../src/server/blog/medium';
import type { BlogRuntime } from '../../src/server/cms/runtime';

const item = (title: string, html: string, link = 'https://medium.com/@a/post') =>
  `<item><title><![CDATA[${title}]]></title><link>${link}</link><guid isPermaLink="false">${link}#id</guid>` +
  `<category><![CDATA[angular]]></category><category><![CDATA[ai-agent]]></category><pubDate>Sat, 31 Oct 2026 10:00:00 GMT</pubDate><content:encoded><![CDATA[${html}]]></content:encoded></item>`;
const feed = (...items: string[]) => `<rss><channel>${items.join('')}</channel></rss>`;

describe('parseMediumFeed', () => {
  it('reads title, date, link, cover and first paragraph', () => {
    const html =
      '<figure><img alt="" src="https://cdn-images-1.medium.com/max/800/1*abc.png" /></figure>' +
      '<p>Angular &amp; <strong>signals</strong>.</p><p>Second.</p>';
    expect(parseMediumFeed(feed(item('What’s New', html)))).toEqual([
      {
        id: 'https://medium.com/@a/post#id',
        title: 'What’s New',
        description: 'Angular & signals.',
        publishedAt: '2026-10-31T10:00:00.000Z',
        image: 'https://cdn-images-1.medium.com/max/1024/1*abc.png',
        href: 'https://medium.com/@a/post',
        external: true,
        tags: ['angular', 'ai-agent'],
      },
    ]);
  });

  it('skips items it cannot link to and images from elsewhere', () => {
    const html = '<figure><img src="https://tracker.example/p.png"></figure>';
    const posts = parseMediumFeed(
      feed(item('Bad link', '', 'javascript:alert(1)'), item('Good', html)),
    );
    expect(posts.map(post => [post.title, post.image])).toEqual([['Good', null]]);
  });
});

describe('mediumPosts', () => {
  afterEach(() => vi.unstubAllGlobals());

  const runtimeWith = (saved: Record<string, unknown> | null) => {
    const updateGlobalDocument = vi.fn(async () => ({}));
    const runtime = { getGlobalDocument: async () => saved, updateGlobalDocument };
    return { runtime: runtime as unknown as BlogRuntime, updateGlobalDocument };
  };

  it('serves the saved copy while it is fresh', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const items = [{ id: 'saved', image: null }];
    const { runtime } = runtimeWith({ items, checkedAt: new Date().toISOString() });
    expect(await mediumPosts(runtime)).toEqual(items);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('keeps the saved copy when Medium fails, and waits before asking again', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.stubGlobal('fetch', async () => new Response('blocked', { status: 403 }));
    const items = [{ id: 'saved', image: null }];
    const { runtime, updateGlobalDocument } = runtimeWith({ items, checkedAt: '2020-01-01' });
    expect(await mediumPosts(runtime)).toEqual(items);
    expect(updateGlobalDocument).toHaveBeenCalledOnce();
  });

  it('serves covers from here, and only those of the articles', async () => {
    const cdn = 'https://cdn-images-1.medium.com/';
    const items = [{ id: 'saved', image: `${cdn}max/1024/1*abc.png` }];
    const { runtime } = runtimeWith({ items, checkedAt: new Date().toISOString() });
    expect((await mediumPosts(runtime))[0]?.image).toBe('/covers/max/1024/1*abc.png');
    expect(await coverSource(runtime, 'max/320/1*abc.png')).toBe(`${cdn}max/320/1*abc.png`);
    expect(await coverSource(runtime, 'max/1024/other.png')).toBeNull();
    expect(await coverSource(runtime, '../max/1024/1*abc.png')).toBeNull();
  });

  it('saves a new feed', async () => {
    vi.stubGlobal('fetch', async () => new Response(feed(item('Fresh', '<p>x</p>'))));
    const { runtime, updateGlobalDocument } = runtimeWith(null);
    expect((await mediumPosts(runtime)).map(post => post.title)).toEqual(['Fresh']);
    expect(updateGlobalDocument).toHaveBeenCalledOnce();
  });
});

describe('Medium images', () => {
  it('offers three widths, except for GIFs, which Medium never resizes', () => {
    const url = '/covers/max/1024/1*abc';
    expect(mediumSrcset(`${url}.png`)).toContain('/max/320/1*abc.png 320w');
    expect(mediumSrcset(`${url}.gif`)).toBeNull();
    expect(mediumSrcset('/api/media/x.png')).toBeNull();
    expect(isGif(`${url}.gif`)).toBe(true);
  });
});
