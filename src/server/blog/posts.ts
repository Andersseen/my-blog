import { inspectRichText } from '@forge-cms/core';

import type { Post, PostBlock, PostImage, PostSummary } from '../../app/blog/models';
import type { BlogRuntime } from '../cms/runtime';
import { highlight } from './highlight';
import { mediumPosts } from './medium';

type Row = Record<string, unknown>;

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

/** Reads as an anonymous visitor, so drafts never leave the CMS. */
const PUBLIC = { user: null, overrideAccess: false } as const;

function summaryOf(row: Row): PostSummary {
  const cover = row['cover'] as Row | string | null | undefined;
  const uploaded = cover && typeof cover === 'object' ? text(cover['url']) : '';
  return {
    id: text(row['id']),
    title: text(row['title']),
    description: text(row['description']),
    publishedAt: text(row['publishedAt']),
    image: uploaded || text(row['coverUrl']) || null,
    href: `/blog/${text(row['slug'])}`,
    external: false,
  };
}

/** Articles written here, newest first. */
export async function ownPosts(runtime: BlogRuntime): Promise<PostSummary[]> {
  const { docs } = await runtime.find({
    collection: 'posts',
    sort: 'publishedAt',
    order: 'desc',
    limit: 100,
    depth: 1,
    ...PUBLIC,
  });
  return docs.map(summaryOf);
}

/** Every article, ours and Medium's, newest first. */
export async function allPosts(runtime: BlogRuntime): Promise<PostSummary[]> {
  const [own, medium] = await Promise.all([ownPosts(runtime), mediumPosts(runtime)]);
  return [...own, ...medium].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

export async function postBySlug(runtime: BlogRuntime, slug: string): Promise<Post | null> {
  const { docs } = await runtime.find({
    collection: 'posts',
    where: { slug: { eq: slug } },
    limit: 1,
    depth: 1,
    ...PUBLIC,
  });
  const row = docs[0];
  if (!row) return null;

  const body = Array.isArray(row['body']) ? (row['body'] as Row[]) : [];
  return {
    ...summaryOf(row),
    revisedAt: text(row['revisedAt']) || null,
    blocks: body.flatMap(blockOf),
    images: await imagesIn(runtime, body),
  };
}

function blockOf(row: Row): PostBlock[] {
  switch (row['blockType']) {
    case 'text':
      return [{ kind: 'text', content: row['content'] }];
    case 'code': {
      const language = text(row['language']) || 'text';
      const html = highlight(text(row['code']), language);
      return [{ kind: 'code', language, filename: text(row['filename']), html }];
    }
    default:
      return [];
  }
}

/** Rich text stores a media id, never a URL: resolve them all with one query. */
async function imagesIn(runtime: BlogRuntime, body: Row[]): Promise<Record<string, PostImage>> {
  const ids = body.flatMap(row =>
    row['blockType'] === 'text' ? inspectRichText(row['content']).images.map(({ id }) => id) : [],
  );
  if (ids.length === 0) return {};
  const { docs } = await runtime.find({
    collection: 'media',
    where: { id: { in: [...new Set(ids)] } },
    limit: 100,
    ...PUBLIC,
  });
  return Object.fromEntries(
    docs.map(doc => [text(doc['id']), { src: text(doc['url']), alt: text(doc['alt']) }]),
  );
}
