import type { RichTextNode } from '@forge-cms/core';

import type { BlogRuntime } from './runtime';

const t = (text: string, code = false): RichTextNode => ({
  type: 'text',
  text,
  ...(code && { code: true }),
});
const p = (...children: RichTextNode[]): RichTextNode => ({ type: 'paragraph', children });
const h2 = (text: string): RichTextNode => ({ type: 'heading', level: 2, children: [t(text)] });
const ul = (...items: string[]): RichTextNode => ({
  type: 'list',
  listType: 'bullet',
  children: items.map(item => ({ type: 'listItem', children: [p(t(item))] })),
});

/** The one article that lived in `src/content/blog` before the CMS, word for word. */
export const FIRST_POST = {
  title: 'Building This Blog As A Product',
  slug: 'building-this-blog-as-a-product',
  description:
    'A local proof post for the Andersseen blog content pipeline, covering the publishing model, multilingual routing, and static-first constraints.',
  publishedAt: '2026-07-16',
  coverUrl: '/images/building-this-blog.jpg',
  body: [
    {
      blockType: 'text',
      content: [
        p(
          t(
            'This is the first local post published from the repository itself. It exists to prove that the blog can render committed MDX content alongside Medium posts without changing the static architecture.',
          ),
        ),
        h2('Español'),
        p(
          t(
            'Este blog no es solo una lista de artículos. Es una pequeña pieza de producto: rápida, multilingue, accesible y mantenible. Publicar este post desde ',
          ),
          t('src/content/blog', true),
          t(
            ' verifica que el camino local funciona antes de depender de él para contenido más importante.',
          ),
        ),
        h2('English'),
        p(
          t(
            'Local posts are intentionally shared across every configured locale for now. The same source renders at ',
          ),
          t('/blog/...', true),
          t(', '),
          t('/en/blog/...', true),
          t(', and '),
          t('/ua/blog/...', true),
          t(
            ', while the surrounding navigation, metadata, dates, breadcrumbs, and layout copy keep using the active locale.',
          ),
        ),
        h2('Українською'),
        p(
          t(
            'Цей допис також перевіряє український маршрут. Контент поки що спільний для всіх мов, але сторінка має коректно відкриватися з українським префіксом, локалізованою навігацією та правильними SEO даними.',
          ),
        ),
        h2('What This Proves'),
        ul(
          'The local Astro content collection can load a real MDX post.',
          'The blog index can include local posts together with Medium posts.',
          'The article layout can render a local optimized hero image.',
          'RSS, sitemap, and JSON-LD can describe local content from the same source.',
        ),
      ],
    },
  ],
};

/**
 * Imports that article into an installation nobody has set up yet. Once the first administrator
 * exists this never writes again, so a deleted post stays deleted.
 */
export async function seedFirstPost(runtime: BlogRuntime): Promise<void> {
  if ((await runtime.count({ collection: 'users' })) > 0) return;
  if ((await runtime.count({ collection: 'posts' })) > 0) return;
  try {
    await runtime.create({ collection: 'posts', data: { ...FIRST_POST, _status: 'published' } });
  } catch (error) {
    // Two isolates can start together; the unique slug lets only one of them win.
    if ((await runtime.count({ collection: 'posts' })) === 0) throw error;
  }
}
