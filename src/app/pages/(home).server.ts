import type { PageServerLoad } from '@analogjs/router';

import { allPosts } from '../../server/blog/posts';
import { getRuntime } from '../../server/cms/runtime';
import { homeProjects } from '../../server/home/projects';

export const load = async ({ event }: PageServerLoad) => {
  const runtime = await getRuntime(event);
  const [posts, others] = await Promise.all([allPosts(runtime), homeProjects(runtime)]);
  return { posts: posts.slice(0, 6), others };
};
