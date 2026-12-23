import { I18N_PROJECT } from '../../app/i18n/project';
import { SITE_URL } from '../../app/site';

/** Absolute URL of a logical path in a locale; the source locale has no prefix. */
export function localizedUrl(path: string, locale: string): string {
  const prefix = locale === I18N_PROJECT.sourceLocale ? '' : `/${locale}`;
  return `${SITE_URL}${path === '/' ? prefix || '/' : `${prefix}${path}`}`;
}

export const escapeXml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
