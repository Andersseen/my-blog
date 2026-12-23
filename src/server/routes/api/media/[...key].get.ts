import { handleFile } from '@forge-cms/runtime';
import { resolveCloudflareEnv } from '@forge-cms/runtime/h3';
import { defineEventHandler, getRouterParam, toWebRequest } from 'h3';

import { getRuntime, type ServerEnv } from '../../../cms/runtime';

/** Serves an uploaded file under its own collection's read access. The R2 bucket stays private. */
export default defineEventHandler(async event =>
  handleFile(
    {
      request: toWebRequest(event),
      env: resolveCloudflareEnv<ServerEnv>(event) ?? {},
      params: { key: getRouterParam(event, 'key') ?? '' },
    },
    { runtime: await getRuntime(event), cacheControl: 'public, max-age=86400' },
  ),
);
