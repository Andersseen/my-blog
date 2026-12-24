import { injectAppI18n } from '../i18n/i18n';
import type { Localized } from './models';

/** Reads texts that the CMS stores in every language. */
export function injectLocalized(): (text: Localized) => string {
  const i18n = injectAppI18n();
  return text => text[i18n.locale()] ?? text.es ?? '';
}
