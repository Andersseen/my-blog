import type { PageServerLoad } from '@analogjs/router';

import { allPosts } from '../../server/blog/posts';
import { getRuntime } from '../../server/cms/runtime';

export const load = async ({ event }: PageServerLoad) => {
  const posts = await allPosts(await getRuntime(event));
  return { posts: posts.slice(0, 6), own: posts.find(post => !post.external) };
};
