import type { PageServerLoad } from '@analogjs/router';

import { allPosts } from '../../server/blog/posts';
import { getRuntime } from '../../server/cms/runtime';

export const load = async ({ event }: PageServerLoad) => ({
  posts: (await allPosts(await getRuntime(event))).slice(0, 6),
});
