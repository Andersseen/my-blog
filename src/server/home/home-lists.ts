import type { PostSummary } from '../../app/blog/models';
import { TOPIC_MOTIFS, type Localized, type Project, type Topic } from '../../app/home/models';
import type { BlogRuntime } from '../cms/runtime';

type Row = Record<string, unknown>;

const ARTICLES_PER_TOPIC = 2;

const text = (value: unknown): string => (typeof value === 'string' ? value : '');
const localized = (value: unknown): Localized =>
  value && typeof value === 'object' ? (value as Localized) : {};
/** Typed by hand in the admin and used as a link. */
const isLink = (value: unknown): boolean => text(value).startsWith('https://');

/** Read without a locale, so the page gets every language and can switch without asking again. */
async function rowsOf(runtime: BlogRuntime, collection: string): Promise<Row[]> {
  const { docs } = await runtime.find({
    collection,
    sort: 'position',
    order: 'asc',
    limit: 12,
    user: null,
    overrideAccess: false,
  });
  return docs;
}

export async function homeTitles(
  runtime: BlogRuntime,
): Promise<{ topics: Localized; projects: Localized }> {
  const home = await runtime.getGlobalDocument({ global: 'home' });
  return { topics: localized(home?.['topicsTitle']), projects: localized(home?.['projectsTitle']) };
}

export async function homeProjects(runtime: BlogRuntime): Promise<Project[]> {
  return (await rowsOf(runtime, 'projects'))
    .filter(row => isLink(row['url']))
    .map(row => ({
      id: text(row['id']),
      name: text(row['name']),
      url: text(row['url']),
      summary: localized(row['summary']),
    }));
}

/** Each topic with its articles: first those chosen in the admin, then the newest that share a tag. */
export async function homeTopics(
  runtime: BlogRuntime,
  posts: readonly PostSummary[],
): Promise<Topic[]> {
  return (await rowsOf(runtime, 'topics')).map(row => {
    const tags = text(row['tags'])
      .split(',')
      .map(tag => tag.trim().toLowerCase());
    const chosen = (Array.isArray(row['articles']) ? (row['articles'] as Row[]) : [])
      .filter(({ url }) => isLink(url))
      .map(({ title, url }) => ({ title: text(title), href: text(url), external: true }));
    const chosenPaths = chosen.map(({ href }) => href.split('?')[0]);
    const tagged = posts
      .filter(post => post.tags?.some(tag => tags.includes(tag)))
      // Medium's feed adds a query to its links.
      .filter(post => !chosenPaths.includes(post.href.split('?')[0]))
      .map(({ title, href, external }) => ({ title, href, external }));
    return {
      id: text(row['id']),
      name: text(row['name']),
      summary: localized(row['summary']),
      motif: TOPIC_MOTIFS.find(motif => motif === row['motif']) ?? null,
      articles: [...chosen, ...tagged].slice(0, ARTICLES_PER_TOPIC),
    };
  });
}
