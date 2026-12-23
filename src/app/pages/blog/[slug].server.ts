import type { PageServerLoad } from '@analogjs/router';

import { postBySlug } from '../../../server/blog/posts';
import { getRuntime } from '../../../server/cms/runtime';

export const load = async ({ event, params }: PageServerLoad) => ({
  post: await postBySlug(await getRuntime(event), params?.['slug'] ?? ''),
});
