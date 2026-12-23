import { handleCreate, UPLOAD_PRESETS } from '@forge-cms/runtime';
import { resolveCloudflareEnv, toForgeRequest } from '@forge-cms/runtime/h3';
import { defineEventHandler } from 'h3';

import { forgeApi } from '../../../cms/http';
import { getRuntime, type ServerEnv } from '../../../cms/runtime';

/**
 * Uploads get the limits that the catch-all route cannot take: a session before the body is read,
 * 10 MiB, and raster images or PDF only. A file without a method in its name, because Nitro would
 * answer 404 to every other method on this path; those go to the ForgeCMS API as usual.
 */
export default defineEventHandler(async event => {
  if (event.method !== 'POST') return forgeApi(event);
  return handleCreate(
    {
      request: toForgeRequest(event),
      env: resolveCloudflareEnv<ServerEnv>(event) ?? {},
      params: { collection: 'media' },
    },
    {
      runtime: await getRuntime(event),
      requireAuth: true,
      allowedRoles: ['admin', 'editor'],
      upload: UPLOAD_PRESETS.conservative,
    },
  );
});
