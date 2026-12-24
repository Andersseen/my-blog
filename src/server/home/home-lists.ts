import type { PostSummary } from '../../app/blog/models';
import { TOPIC_MOTIFS, type Localized, type Project, type Topic } from '../../app/home/models';
import type { BlogRuntime } from '../cms/runtime';

type Row = Record<string, unknown>;

const MIN_ARTICLES = 2;
const MAX_ARTICLES = 3;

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

/**
 * Each topic with the articles chosen in the admin, topped up with the newest that share one of its
 * tags. No article appears in two topics.
 */
export async function homeTopics(
  runtime: BlogRuntime,
  posts: readonly PostSummary[],
): Promise<Topic[]> {
  const used = new Set<string>();
  /** False the second time. Medium's feed adds a query to its links. */
  const isNew = (href: string): boolean => {
    const address = href.split('?')[0] ?? href;
    if (used.has(address)) return false;
    used.add(address);
    return true;
  };

  const topics = (await rowsOf(runtime, 'topics')).map((row): { tags: string[]; topic: Topic } => ({
    tags: text(row['tags'])
      .split(',')
      .map(tag => tag.trim().toLowerCase()),
    topic: {
      id: text(row['id']),
      name: text(row['name']),
      summary: localized(row['summary']),
      motif: TOPIC_MOTIFS.find(motif => motif === row['motif']) ?? null,
      articles: (Array.isArray(row['articles']) ? (row['articles'] as Row[]) : [])
        .filter(({ url }) => isLink(url) && isNew(text(url)))
        .slice(0, MAX_ARTICLES)
        .map(({ title, url }) => ({ title: text(title), href: text(url), external: true })),
    },
  }));

  // Only now, so that a chosen article is never taken by another topic's tags.
  for (const { tags, topic } of topics) {
    for (const { title, href, external, tags: own } of posts) {
      if (topic.articles.length >= MIN_ARTICLES) break;
      if (own?.some(tag => tags.includes(tag)) && isNew(href)) {
        topic.articles.push({ title, href, external });
      }
    }
  }
  return topics.map(({ topic }) => topic);
}
