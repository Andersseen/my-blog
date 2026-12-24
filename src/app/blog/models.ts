/** What the server sends to the pages. Plain JSON: dates are ISO strings. */
export interface PostSummary {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  image: string | null;
  /** Logical path (`/blog/slug`) for an article of ours, absolute URL for a Medium one. */
  href: string;
  external: boolean;
  /** Medium's own, such as `front-end-development`. */
  tags?: string[];
}

export interface PostImage {
  src: string;
  alt: string;
}

export type PostBlock =
  | { kind: 'text'; content: unknown }
  | { kind: 'code'; language: string; filename: string; html: string };

export interface Post extends PostSummary {
  revisedAt: string | null;
  blocks: PostBlock[];
  /** Images used inside the text, by media id. */
  images: Record<string, PostImage>;
}
