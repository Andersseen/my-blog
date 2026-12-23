import { UsersCollectionAuthAdapter } from '@forge-cms/auth';
import {
  D1DatabaseAdapter,
  R2StorageAdapter,
  type D1Database,
  type R2Bucket,
} from '@forge-cms/cloudflare';
import { DatabaseAuthThrottle, ForgeCmsRuntime } from '@forge-cms/runtime';
import { resolveCloudflareEnv } from '@forge-cms/runtime/h3';
import type { H3Event } from 'h3';

import { collections, globals } from './collections';
import { seedFirstPost } from './seed';

export interface ServerEnv {
  DB?: D1Database;
  BUCKET?: R2Bucket;
  AUTH_SECRET?: string;
  SETUP_TOKEN?: string;
}

export type BlogRuntime = ForgeCmsRuntime<ServerEnv>;

interface Cms {
  runtime: BlogRuntime;
  throttle: DatabaseAuthThrottle;
}

let cms: Promise<Cms> | undefined;

/** Built on the first request (Workers allow no I/O at module load); a failed start is retried. */
export function getCms(env: ServerEnv | undefined): Promise<Cms> {
  cms ??= build(env ?? {}).catch((error: unknown) => {
    cms = undefined;
    throw error;
  });
  return cms;
}

export async function getRuntime(event: H3Event): Promise<BlogRuntime> {
  return (await getCms(resolveCloudflareEnv<ServerEnv>(event))).runtime;
}

async function build(env: ServerEnv): Promise<Cms> {
  const { database, storage } = await adapters(env);
  const auth = new UsersCollectionAuthAdapter({ devMode: import.meta.dev === true }).init({
    ...env,
    userDatabase: database,
  });

  const runtime = new ForgeCmsRuntime<ServerEnv>({
    collections,
    globals,
    adapters: { database, auth, storage },
    env,
  });
  runtime.init();
  await runtime.syncSchema();

  const throttle = new DatabaseAuthThrottle({
    database,
    clientKey: request => request.headers.get('cf-connecting-ip') ?? 'unknown',
  });
  await throttle.syncSchema();
  await seedFirstPost(runtime);
  return { runtime, throttle };
}

/** D1 + R2. `pnpm dev` has no bindings and uses memory instead; a build without them must fail. */
async function adapters(env: ServerEnv) {
  if (import.meta.dev && !env.DB) {
    const { InMemoryDatabaseAdapter } = await import('@forge-cms/db');
    const { InMemoryStorageAdapter } = await import('@forge-cms/storage');
    return { database: new InMemoryDatabaseAdapter(), storage: new InMemoryStorageAdapter() };
  }
  if (!env.DB) throw new Error('Missing D1 binding "DB"');
  return { database: new D1DatabaseAdapter(), storage: new R2StorageAdapter() };
}
