import { createForgeHandler, resolveCloudflareEnv } from '@forge-cms/runtime/h3';

import { getCms, type ServerEnv } from './runtime';

/** The whole ForgeCMS HTTP API: content, sessions, users and first-administrator setup. */
export const forgeApi = createForgeHandler<ServerEnv | undefined>({
  resolveEnv: event => resolveCloudflareEnv<ServerEnv>(event) ?? devEnv(),
  getRuntime: async env => (await getCms(env)).runtime,
  cookieSecure: request => new URL(request.url).protocol === 'https:',
  // The runtime was just built for this same request, so this only reads the cached one.
  throttle: async attempt => (await getCms(undefined)).throttle.throttle(attempt),
  routes: {
    users: true,
    // Answers 404 until email is configured (`login-email.ts`).
    loginCode: true,
    versions: true,
    bootstrap: { secret: env => env?.SETUP_TOKEN },
  },
});

/** `pnpm dev` has no Cloudflare bindings: any administrator lives in memory until the restart. */
function devEnv(): ServerEnv | undefined {
  return import.meta.dev ? { SETUP_TOKEN: 'local-setup-token' } : undefined;
}
