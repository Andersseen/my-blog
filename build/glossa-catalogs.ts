import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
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
  url: (locale: string) => string;
  directory?: string;
}): Plugin {
  const cache = new Map<string, Promise<string>>();

  async function read(locale: string): Promise<string> {
    if (options.directory) return readFile(join(options.directory, `${locale}.json`), 'utf8');
    const url = options.url(locale);
    const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!response.ok) throw new Error(`Glossa answered ${response.status} for ${url}`);
    return response.text();
  }

  return {
    name: 'my-blog:glossa-catalogs',
    resolveId: id => (id.startsWith(PREFIX) ? `\0${id}` : undefined),
    async load(id) {
      if (!id.startsWith(`\0${PREFIX}`)) return undefined;
      const locale = id.slice(PREFIX.length + 1);
      if (!cache.has(locale)) cache.set(locale, read(locale));
      const catalog: unknown = JSON.parse(await cache.get(locale)!);
      return `export default ${JSON.stringify(catalog)};`;
    },
  };
}
