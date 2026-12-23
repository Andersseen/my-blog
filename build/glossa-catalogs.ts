import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import type { Plugin } from 'vite';

const PREFIX = 'virtual:glossa/';

/**
 * Bakes each Glossa catalog into the build as `virtual:glossa/<locale>`.
 *
 * Glossa stays the only place translations are written, and neither the Worker nor the browser
 * depends on it at runtime: a Glossa outage can stop a deploy, never the site. Nothing is written
 * to the repo. `GLOSSA_CATALOGS_DIR` reads `<locale>.json` from a folder instead, to build offline.
 */
export function glossaCatalogs(options: {
  locales: readonly string[];
  url: (locale: string) => string;
  directory?: string;
}): Plugin {
  const catalogs = new Map<string, string>();

  async function read(locale: string): Promise<string> {
    if (options.directory) return readFile(join(options.directory, `${locale}.json`), 'utf8');
    const url = options.url(locale);
    const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!response.ok) throw new Error(`Glossa answered ${response.status} for ${url}`);
    return response.text();
  }

  async function readWithRetries(locale: string, attempts = 4): Promise<string> {
    for (let attempt = 1; ; attempt++) {
      try {
        return await read(locale);
      } catch (error) {
        if (options.directory || attempt === attempts) throw error;
        await setTimeout(attempt * 1000);
      }
    }
  }

  return {
    name: 'my-blog:glossa-catalogs',
    // Before anything compiles: while the build keeps the process busy, Node gives up on a connection
    // after 250 ms without having looked at it.
    async configResolved() {
      if (catalogs.size > 0) return;
      await Promise.all(
        options.locales.map(async locale => catalogs.set(locale, await readWithRetries(locale))),
      );
    },
    resolveId: id => (id.startsWith(PREFIX) ? `\0${id}` : undefined),
    load(id) {
      if (!id.startsWith(`\0${PREFIX}`)) return undefined;
      const locale = id.slice(PREFIX.length + 1);
      const text = catalogs.get(locale);
      if (text === undefined) throw new Error(`Unknown Glossa locale "${locale}"`);
      const catalog: unknown = JSON.parse(text);
      return `export default ${JSON.stringify(catalog)};`;
    },
  };
}
