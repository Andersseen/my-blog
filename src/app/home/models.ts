/** A text in every language, as ForgeCMS stores it. A missing one falls back to Spanish. */
export type Localized = Partial<Record<'es' | 'en' | 'uk', string>>;

export interface Project {
  id: string;
  name: string;
  url: string;
  summary: Localized;
}

/** Drawings that `TopicMotif` knows. */
export const TOPIC_MOTIFS = [
  'interface',
  'requests',
  'pipeline',
  'rack',
  'prompt',
  'headlines',
] as const;
export type Motif = (typeof TOPIC_MOTIFS)[number];

export interface Topic {
  id: string;
  name: string;
  summary: Localized;
  motif: Motif | null;
  articles: { title: string; href: string; external: boolean }[];
}
