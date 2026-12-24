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

  it('move the two old links, and leave the rest of the project as it was', async () => {
    const byName = async () =>
      Object.fromEntries((await homeProjects(runtime)).map(project => [project.name, project]));
    const { Quartz: before } = await byName();
    await runtime.update({
      collection: 'projects',
      id: before!.id,
      data: { url: 'https://stack.andersseen.dev/quartz' },
    });
    await seedHome(runtime);
    expect((await byName())['Quartz']).toEqual(before);
    expect(before?.url).toBe('https://quartz-headless.andersseen.dev');
  });

  it('leave out a link that is not https', async () => {
    await runtime.create({
      collection: 'projects',
      data: { name: 'Bad', url: 'javascript:alert(1)' },
    });
    expect((await homeProjects(runtime)).map(({ name }) => name)).not.toContain('Bad');
  });

  it('start with two articles in every topic and none repeated', async () => {
    const topics = await homeTopics(runtime, []);
    expect(topics.map(({ articles }) => articles.length)).toEqual([2, 2, 2, 2, 2, 2]);
    const links = topics.flatMap(({ articles }) => articles.map(({ href }) => href));
    expect(new Set(links).size).toBe(links.length);
  });

  it('top a topic up with the newest articles that share a tag and are in no other', async () => {
    const { docs } = await runtime.find({ collection: 'topics' });
    for (const { id, name } of docs) {
      const articles = name === 'Tech news' ? [{ title: 'Chosen', url: 'https://a.example' }] : [];
      await runtime.update({ collection: 'topics', id: String(id), data: { articles } });
    }
    const post = (title: string, href: string, ...tags: string[]) =>
      ({ title, href, external: true, tags }) as PostSummary;
    const topics = await homeTopics(runtime, [
      post('Chosen', 'https://a.example?source=rss', 'angular'),
      post('B', 'https://b.example', 'angular', 'devops'),
      post('C', 'https://c.example', 'angular'),
      post('D', 'https://d.example', 'angular', 'devops'),
    ]);
    const titles = (name: string) =>
      topics.find(topic => topic.name === name)?.articles.map(({ title }) => title);
    expect(titles('Frontend')).toEqual(['B', 'C']);
    expect(titles('DevOps')).toEqual(['D']);
    expect(titles('Tech news')).toEqual(['Chosen']);
  });
});
