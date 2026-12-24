/** A text in every language, as ForgeCMS stores it. A missing one falls back to Spanish. */
export type Localized = Partial<Record<'es' | 'en' | 'uk', string>>;

export interface Project {
  id: string;
  name: string;
  url: string;
  summary: Localized;
}
