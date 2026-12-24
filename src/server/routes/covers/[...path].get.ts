import { createError, defineEventHandler, getRouterParam } from 'h3';

import { coverSource } from '../../blog/medium';
import { getRuntime } from '../../cms/runtime';

const YEAR = 365 * 24 * 60 * 60;

/** Medium's own image server sets tracking cookies, so readers get the covers from here. */
export default defineEventHandler(async event => {
  const source = await coverSource(await getRuntime(event), getRouterParam(event, 'path') ?? '');
  if (!source) throw createError({ statusCode: 404 });

  // `cf` keeps the picture in Cloudflare's cache; elsewhere it is ignored.
  const init: RequestInit & { cf: object } = { cf: { cacheEverything: true, cacheTtl: YEAR } };
  const answer = await fetch(source, init);
  const type = answer.headers.get('content-type') ?? '';
  if (!answer.ok || !/^image\/(?:avif|gif|jpeg|png|webp)\b/.test(type)) {
    console.warn(`Cover not available (${answer.status}): ${source}`);
    throw createError({ statusCode: 502 });
  }
  return new Response(answer.body, {
    headers: { 'content-type': type, 'cache-control': `public, max-age=${YEAR}, immutable` },
  });
});
