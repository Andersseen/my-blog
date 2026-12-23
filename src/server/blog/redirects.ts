/** New address of a URL that the Astro site served, or `null` when it did not move. */
export function redirectFor(pathname: string): string | null {
  if (pathname.startsWith('/api/')) return null;
  if (pathname === '/sitemap-index.xml' || pathname === '/sitemap-0.xml') return '/sitemap.xml';

  // `/ua` was the Ukrainian route; Etyma serves a locale under its own code. `/es` never had pages.
  const target =
    pathname
      .replace(/\/{2,}/g, '/')
      .replace(/^\/ua(?=\/|$)/, '/uk')
      .replace(/^\/es(?=\/|$)/, '')
      .replace(/\/+$/, '') || '/';
  return target === pathname ? null : target;
}
