import { writeFile } from 'node:fs/promises';

/**
 * Which paths Cloudflare serves without running the Worker. Nitro's own `_routes.json` lists every
 * file under `/public/…`, which matches nothing, and passes the 100-rule limit of Pages.
 */
const routes = {
  version: 1,
  include: ['/*'],
  exclude: [
    '/assets/*',
    '/fonts/*',
    '/images/*',
    '/apple-touch-icon.png',
    '/favicon.ico',
    '/favicon.svg',
    '/icon-192.png',
    '/icon-512.png',
    '/maskable-icon-512.png',
    '/robots.txt',
    '/site.webmanifest',
    '/social-card-default.svg',
    '/sw.js',
  ],
};

await writeFile('dist/analog/public/_routes.json', `${JSON.stringify(routes, null, 2)}\n`);
