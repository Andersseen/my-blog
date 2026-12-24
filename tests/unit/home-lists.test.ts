import { InMemoryAuthAdapter } from '@forge-cms/auth';
import { InMemoryDatabaseAdapter } from '@forge-cms/db';
import { ForgeCmsRuntime } from '@forge-cms/runtime';
import { InMemoryStorageAdapter } from '@forge-cms/storage';
import { beforeEach, describe, expect, it } from 'vitest';

import type { PostSummary } from '../../src/app/blog/models';
import { collections, globals } from '../../src/server/cms/collections';
import type { BlogRuntime, ServerEnv } from '../../src/server/cms/runtime';
import { seedHome } from '../../src/server/cms/seed-home';
import { homeProjects, homeTitles, homeTopics } from '../../src/server/home/home-lists';

describe('home page lists', () => {
  let runtime: BlogRuntime;

  beforeEach(async () => {
    runtime = new ForgeCmsRuntime<ServerEnv>({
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
    await seedHome(runtime);
  });

  it('start with every project in the three languages, in order', async () => {
    const projects = await homeProjects(runtime);
    expect(Object.keys((await homeTitles(runtime)).projects).sort()).toEqual(['en', 'es', 'uk']);
    expect(projects[0]?.name).toBe('ForgeCMS');
    for (const project of projects) {
      expect(Object.keys(project.summary).sort()).toEqual(['en', 'es', 'uk']);
    }
  });

  it('do not come back after being deleted', async () => {
    const projects = await homeProjects(runtime);
    for (const { id } of projects) await runtime.delete({ collection: 'projects', id });
    await seedHome(runtime);
    expect(await homeProjects(runtime)).toEqual([]);
  });

  it('leave out a link that is not https', async () => {
    await runtime.create({
      collection: 'projects',
      data: { name: 'Bad', url: 'javascript:alert(1)' },
    });
    expect((await homeProjects(runtime)).map(({ name }) => name)).not.toContain('Bad');
  });

  it('give each topic its chosen articles first, then the newest with one of its tags', async () => {
    const encore =
      'https://medium.com/@andriipap/encore-2-0-is-here-you-can-keep-your-backend-framework-0e9231ea24b3?source=rss';
    const post = (title: string, href: string, tags: string[]) =>
      ({ title, href, external: true, tags }) as PostSummary;
    const topics = await homeTopics(runtime, [
      post('Encore', encore, ['devops', 'tech-news']),
      post('A', 'https://a.example', ['angular']),
      post('B', 'https://b.example', ['angular']),
      post('C', 'https://c.example', ['angular']),
    ]);
    const titles = (name: string) =>
      topics.find(topic => topic.name === name)?.articles.map(({ title }) => title);
    expect(titles('Frontend')).toEqual(['A', 'B']);
    expect(titles('DevOps')).toEqual(['Encore']);
    expect(titles('Home lab')).toEqual([]);
    expect(titles('Tech news')).toEqual([
      'Encore 2.0 Is Here. You Can Keep Your Backend Framework.',
    ]);
  });
});
