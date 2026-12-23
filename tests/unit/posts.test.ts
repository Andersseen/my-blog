import { InMemoryAuthAdapter } from '@forge-cms/auth';
import { InMemoryDatabaseAdapter } from '@forge-cms/db';
import { ForgeCmsRuntime } from '@forge-cms/runtime';
import { InMemoryStorageAdapter } from '@forge-cms/storage';
import { describe, expect, it } from 'vitest';

import { ownPosts, postBySlug } from '../../src/server/blog/posts';
import { collections, globals } from '../../src/server/cms/collections';
import type { BlogRuntime, ServerEnv } from '../../src/server/cms/runtime';
import { FIRST_POST, seedFirstPost } from '../../src/server/cms/seed';

async function createRuntime(): Promise<BlogRuntime> {
  const runtime = new ForgeCmsRuntime<ServerEnv>({
    collections,
    globals,
    adapters: {
      database: new InMemoryDatabaseAdapter(),
      auth: new InMemoryAuthAdapter(),
      storage: new InMemoryStorageAdapter(),
    },
    env: {},
  });
  runtime.init();
  await runtime.syncSchema();
  return runtime;
}

const draft = {
  title: 'Not yet',
  slug: 'not-yet',
  description: 'x',
  publishedAt: '2026-12-01',
  _status: 'draft' as const,
};

describe('seedFirstPost', () => {
  it('imports the article once', async () => {
    const runtime = await createRuntime();
    await seedFirstPost(runtime);
    await seedFirstPost(runtime);
    expect((await ownPosts(runtime)).map(post => post.href)).toEqual([`/blog/${FIRST_POST.slug}`]);
  });

  it('does not bring a deleted article back once there is an administrator', async () => {
    const runtime = await createRuntime();
    await runtime.adapters.database.create('users', { email: 'a@example.com', role: 'admin' });
    await seedFirstPost(runtime);
    expect(await ownPosts(runtime)).toEqual([]);
  });
});

describe('public reads', () => {
  it('never return a draft', async () => {
    const runtime = await createRuntime();
    await runtime.create({ collection: 'posts', data: draft });
    expect(await ownPosts(runtime)).toEqual([]);
    expect(await postBySlug(runtime, draft.slug)).toBeNull();
  });

  it('return the blocks of an article, with escaped and highlighted code', async () => {
    const runtime = await createRuntime();
    await runtime.create({
      collection: 'posts',
      data: {
        ...draft,
        _status: 'published',
        body: [
          { blockType: 'code', language: 'typescript', filename: 'a.ts', code: 'const a = 1;' },
          { blockType: 'code', language: 'text', code: '<script>alert(1)</script>' },
        ],
      },
    });
    const post = await postBySlug(runtime, draft.slug);
    expect(post?.blocks).toEqual([
      expect.objectContaining({
        kind: 'code',
        filename: 'a.ts',
        html: expect.stringContaining('token keyword'),
      }),
      expect.objectContaining({ html: '&lt;script&gt;alert(1)&lt;/script&gt;' }),
    ]);
  });
});
