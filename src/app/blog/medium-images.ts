const MEDIUM_CDN = 'https://cdn-images-1.medium.com/';
const WIDTHS = [320, 640, 1024];

/** Medium resizes by URL (`/max/<width>/`), except animated GIFs, which always come full size. */
export function mediumSrcset(url: string): string | null {
  if (!url.startsWith(MEDIUM_CDN) || !/\/max\/\d+\//.test(url) || isGif(url)) return null;
  return WIDTHS.map(width => `${url.replace(/\/max\/\d+\//, `/max/${width}/`)} ${width}w`).join(
    ', ',
  );
}

export const isGif = (url: string): boolean => /\.gif(?:$|\?)/i.test(url);
