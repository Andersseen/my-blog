import { defineRemoteI18n } from '@etyma/core';
import { injectI18n } from '@etyma/angular';

import contract from './etyma.generated';
import { I18N_PROJECT } from './project';

/**
 * Glossa owns the text, Etyma loads and types it. Each catalog is baked into the build
 * (`build/glossa-catalogs.ts`), so a translation edit goes live with the next deploy.
 */
export const i18n = defineRemoteI18n({
  locales: I18N_PROJECT.locales,
  sourceLocale: I18N_PROJECT.sourceLocale,
  contract,
  loaders: {
    es: () => import('virtual:glossa/es').then(module => module.default),
    en: () => import('virtual:glossa/en').then(module => module.default),
    uk: () => import('virtual:glossa/uk').then(module => module.default),
  },
});

/** Typed handle for components. The return type is inferred so `t()` keeps each key's params. */
export const injectAppI18n = () => injectI18n(i18n);
