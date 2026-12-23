/**
 * The Glossa project: which locales exist, which one is the source and where each catalog is
 * served. Read at build time only. Keep it free of imports: `vite.config.ts` loads it.
 */
export const I18N_PROJECT = {
  locales: ['es', 'en', 'uk'],
  sourceLocale: 'es',
  remote: 'https://glossa.andersseen.dev/i18n/my-blog/{locale}.json',
} as const;

export const catalogUrl = (locale: string): string =>
  I18N_PROJECT.remote.replace('{locale}', locale);
