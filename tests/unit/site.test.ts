import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { formatDate } from '../../src/app/blog/format-date';
import type { PostSummary } from '../../src/app/blog/models';
import { searchPosts } from '../../src/app/blog/search';
import { localizedUrl } from '../../src/server/blog/i18n-urls';
import { redirectFor } from '../../src/server/blog/redirects';

describe('redirectFor', () => {
  it.each([
    ['/ua', '/uk'],
    ['/ua/blog/a-post/', '/uk/blog/a-post'],
    ['/es', '/'],
    ['/es/blog/', '/blog'],
    ['/blog/', '/blog'],
    ['/sitemap-index.xml', '/sitemap.xml'],
    ['//evil.example/', '/evil.example'],
  ])('%s moved to %s', (from, to) => expect(redirectFor(from)).toBe(to));

  it.each(['/', '/blog', '/en/blog/a-post', '/uk', '/uae', '/api/v1/posts/'])(
    '%s stays where it is',
    path => expect(redirectFor(path)).toBeNull(),
  );
});

describe('localizedUrl', () => {
  it('prefixes every language but the source', () => {
    expect(localizedUrl('/', 'es')).toBe('https://andersseen.dev/');
    expect(localizedUrl('/', 'uk')).toBe('https://andersseen.dev/uk');
    expect(localizedUrl('/blog', 'en')).toBe('https://andersseen.dev/en/blog');
  });
});

describe('searchPosts', () => {
  const posts = ['Señales en Angular', 'Web Components'].map(
    title => ({ title, description: '' }) as PostSummary,
  );

  it('ignores accents and case, and needs every word', () => {
    expect(searchPosts(posts, 'ANGULAR senales')).toEqual([posts[0]]);
    expect(searchPosts(posts, 'angular web')).toEqual([]);
    expect(searchPosts(posts, '  ')).toBe(posts);
  });
});

describe('formatDate', () => {
  it('prints the stored day in any time zone', () => {
    expect(formatDate('2026-07-16', 'en')).toBe('Jul 16, 2026');
    expect(formatDate('nonsense', 'en')).toBe('');
  });
});

describe('static files', () => {
  it('keep the kill switch of the retired service worker', () => {
    const code = readFileSync('public/sw.js', 'utf8').replace(/^\s*\/\/.*$/gm, '');
    expect(code).not.toMatch(/addEventListener\(\s*['"]fetch['"]/);
    expect(code).toContain('registration.unregister()');
    expect(readFileSync('public/_headers', 'utf8')).toMatch(/\/sw\.js\s+Cache-Control: no-cache/);
  });
});
