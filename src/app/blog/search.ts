import type { PostSummary } from './models';

const normalize = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** Articles whose title or description contains every word of the query, accents aside. */
export function searchPosts(posts: readonly PostSummary[], query: string): readonly PostSummary[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return posts;
  return posts.filter(post => {
    const text = normalize(`${post.title} ${post.description}`);
    return words.every(word => text.includes(word));
  });
}
