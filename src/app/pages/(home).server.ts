import type { PageServerLoad } from '@analogjs/router';

import { allPosts } from '../../server/blog/posts';
import { getRuntime } from '../../server/cms/runtime';
import { homeProjects, homeTitles, homeTopics } from '../../server/home/home-lists';

export const load = async ({ event }: PageServerLoad) => {
  const runtime = await getRuntime(event);
  const posts = await allPosts(runtime);
  const [titles, projects, topics] = await Promise.all([
    homeTitles(runtime),
    homeProjects(runtime),
    homeTopics(runtime, posts),
  ]);
  return { posts: posts.slice(0, 6), titles, projects, topics };
};
