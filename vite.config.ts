import analog from '@analogjs/platform';
import { etymaRemoteContract, etymaRemoteValidation } from '@etyma/tooling/vite';
import { angularLinker } from '@forge-cms/admin/vite';
import tailwindcss from '@tailwindcss/vite';
import type { HtmlTagDescriptor, Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

import { glossaCatalogs } from './build/glossa-catalogs.ts';
import { catalogUrl, I18N_PROJECT } from './src/app/i18n/project.ts';

/** Local folder of catalogs, for building without network. Unset in CI and production. */
const catalogsDirectory = process.env['GLOSSA_CATALOGS_DIR'];

/** Umami, only when both variables exist at build time. */
function umami(): Plugin {
  return {
    name: 'my-blog:umami',
    transformIndexHtml(): HtmlTagDescriptor[] {
      const src = process.env['PUBLIC_UMAMI_URL'];
      const id = process.env['PUBLIC_UMAMI_WEBSITE_ID'];
      return src && id
        ? [{ tag: 'script', attrs: { defer: true, src, 'data-website-id': id }, injectTo: 'head' }]
        : [];
    },
  };
}

/** Replaced by a new nonce in every response. Random, so no content can carry it. */
const cspPlaceholder = `csp-${crypto.randomUUID()}`;

/** Angular reads the nonce from its root element. */
const angularNonce = (): Plugin => ({
  name: 'my-blog:angular-nonce',
  transformIndexHtml: html =>
    html.replace('<app-root>', `<app-root ngCspNonce="${cspPlaceholder}">`),
});

export default defineConfig(({ mode, command }) => ({
  ...(command === 'build' && { html: { cspNonce: cspPlaceholder } }),
  build: { target: ['es2022'] },
  resolve: { mainFields: ['module'] },
  plugins: [
    ...(mode === 'test' || catalogsDirectory
      ? []
      : [
          // Refreshes the committed key contract from Glossa's source catalog.
          etymaRemoteContract({
            source: catalogUrl(I18N_PROJECT.sourceLocale),
            output: 'src/app/i18n/etyma.generated.ts',
          }),
          // A missing key, broken MessageFormat 2 or dropped placeholder fails the build.
          etymaRemoteValidation({
            remote: I18N_PROJECT.remote,
            locales: I18N_PROJECT.locales,
            sourceLocale: I18N_PROJECT.sourceLocale,
          }),
        ]),
    ...(mode === 'test'
      ? []
      : [
          glossaCatalogs({
            locales: I18N_PROJECT.locales,
            url: catalogUrl,
            ...(catalogsDirectory && { directory: catalogsDirectory }),
          }),
        ]),
    // ForgeCMS and Volt UI ship partial Ivy: the Angular linker finishes the job.
    angularLinker(),
    ...(mode === 'test'
      ? []
      : [
          analog({
            // Every page is rendered per request, so publishing in the CMS needs no deploy.
            prerender: { routes: [] },
            nitro: {
              preset: 'cloudflare-pages',
              sourceMap: false,
              replace: { __CSP_PLACEHOLDER__: JSON.stringify(cspPlaceholder) },
              // Each Prism grammar is a bare import that Nitro would otherwise drop.
              moduleSideEffects: ['prismjs/'],
              routeRules: {
                // The admin is client-only.
                '/admin': { ssr: false, headers: { 'x-robots-tag': 'noindex' } },
                '/admin/**': { ssr: false, headers: { 'x-robots-tag': 'noindex' } },
              },
            },
          }),
          tailwindcss(),
          umami(),
          angularNonce(),
        ]),
  ],
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
}));
