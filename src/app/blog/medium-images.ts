const WIDTHS = [320, 640, 1024];

/** Medium's covers, served from here (`server/routes/covers`). */
export const COVERS = '/covers/';

/** Medium resizes by URL (`max/<width>/`), except animated GIFs, which always come full size. */
export function mediumSrcset(url: string): string | null {
  if (!url.startsWith(COVERS) || !/\/max\/\d+\//.test(url) || isGif(url)) return null;
  return WIDTHS.map(width => `${url.replace(/\/max\/\d+\//, `/max/${width}/`)} ${width}w`).join(
    ', ',
  );
}

export const isGif = (url: string): boolean => /\.gif(?:$|\?)/i.test(url);
