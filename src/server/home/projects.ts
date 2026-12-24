import type { Localized, Project } from '../../app/home/models';
import type { BlogRuntime } from '../cms/runtime';

const text = (value: unknown): string => (typeof value === 'string' ? value : '');
const localized = (value: unknown): Localized =>
  value && typeof value === 'object' ? (value as Localized) : {};

/** Read without a locale, so the page gets every language and can switch without asking again. */
export async function homeProjects(
  runtime: BlogRuntime,
): Promise<{ title: Localized; projects: Project[] }> {
  const [home, { docs }] = await Promise.all([
    runtime.getGlobalDocument({ global: 'home' }),
    runtime.find({
      collection: 'projects',
      sort: 'position',
      order: 'asc',
      limit: 12,
      user: null,
      overrideAccess: false,
    }),
  ]);
  return {
    title: localized(home?.['projectsTitle']),
    projects: docs
      // Typed by hand in the admin and used as a link.
      .filter(row => text(row['url']).startsWith('https://'))
      .map(row => ({
        id: text(row['id']),
        name: text(row['name']),
        url: text(row['url']),
        summary: localized(row['summary']),
      })),
  };
}
