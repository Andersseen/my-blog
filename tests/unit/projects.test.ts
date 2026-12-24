import { InMemoryAuthAdapter } from '@forge-cms/auth';
import { InMemoryDatabaseAdapter } from '@forge-cms/db';
import { ForgeCmsRuntime } from '@forge-cms/runtime';
import { InMemoryStorageAdapter } from '@forge-cms/storage';
import { beforeEach, describe, expect, it } from 'vitest';

import { collections, globals } from '../../src/server/cms/collections';
import type { BlogRuntime, ServerEnv } from '../../src/server/cms/runtime';
import { seedProjects } from '../../src/server/cms/seed-projects';
import { homeProjects } from '../../src/server/home/projects';

describe('projects on the home page', () => {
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
    await seedProjects(runtime);
  });

  it('start with every project in the three languages, in order', async () => {
    const { title, projects } = await homeProjects(runtime);
    expect(Object.keys(title).sort()).toEqual(['en', 'es', 'uk']);
    expect(projects[0]?.name).toBe('ForgeCMS');
    for (const project of projects) {
      expect(Object.keys(project.summary).sort()).toEqual(['en', 'es', 'uk']);
    }
  });

  it('do not come back after being deleted', async () => {
    const { projects } = await homeProjects(runtime);
    for (const { id } of projects) await runtime.delete({ collection: 'projects', id });
    await seedProjects(runtime);
    expect((await homeProjects(runtime)).projects).toEqual([]);
  });

  it('leave out a link that is not https', async () => {
    await runtime.create({
      collection: 'projects',
      data: { name: 'Bad', url: 'javascript:alert(1)' },
    });
    expect((await homeProjects(runtime)).projects.map(({ name }) => name)).not.toContain('Bad');
  });
});
