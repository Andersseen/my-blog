import { defineUsersCollection } from '@forge-cms/auth';
import {
  defineBlock,
  defineCollection,
  defineField,
  defineGlobal,
  type CmsUser,
} from '@forge-cms/core';

import { TOPIC_MOTIFS } from '../../app/home/models';

const isEditor = ({ user }: { user?: CmsUser | null }): boolean =>
  user?.role === 'admin' || user?.role === 'editor';
const isAdmin = ({ user }: { user?: CmsUser | null }): boolean => user?.role === 'admin';
const nobody = (): boolean => false;

export const users = defineUsersCollection();

export const media = defineCollection({
  slug: 'media',
  upload: true,
  admin: { useAsTitle: 'filename' },
  fields: {
    filename: defineField.text({ required: true, label: 'Archivo' }),
    alt: defineField.text({ label: 'Texto alternativo' }),
    url: defineField.text({ label: 'URL' }),
    contentType: defineField.text({ label: 'Tipo' }),
    filesize: defineField.number({ label: 'Tamaño' }),
  },
  access: { read: () => true, create: isEditor, update: isEditor, delete: isAdmin },
});

/** Languages the code block can highlight; `blog/highlight.ts` has one grammar for each. */
export const CODE_LANGUAGES = ['typescript', 'html', 'css', 'json', 'bash', 'text'];

/**
 * An article written here. The body is a list of blocks because ForgeCMS rich text has no code
 * blocks: `text` holds prose and images, `code` holds a snippet.
 */
export const posts = defineCollection({
  slug: 'posts',
  drafts: true,
  versions: true,
  admin: { useAsTitle: 'title' },
  fields: {
    title: defineField.text({ required: true, label: 'Título' }),
    slug: defineField.slug({
      required: true,
      unique: true,
      autoGenerate: true,
      sourceField: 'title',
      label: 'Slug (URL)',
    }),
    description: defineField.textarea({ required: true, maxLength: 300, label: 'Descripción' }),
    publishedAt: defineField.date({ required: true, label: 'Fecha de publicación' }),
    revisedAt: defineField.date({ label: 'Fecha de actualización' }),
    cover: defineField.upload({ collection: 'media', label: 'Portada' }),
    coverUrl: defineField.text({ label: 'Portada por URL (si no hay archivo)' }),
    body: defineField.blocks({
      label: 'Contenido',
      blocks: [
        defineBlock({
          slug: 'text',
          label: 'Texto',
          fields: {
            content: defineField.richtext({ media: { collection: 'media' }, label: 'Texto' }),
          },
        }),
        defineBlock({
          slug: 'code',
          label: 'Código',
          fields: {
            language: defineField.select({ options: CODE_LANGUAGES, label: 'Lenguaje' }),
            filename: defineField.text({ label: 'Nombre del archivo' }),
            code: defineField.textarea({ required: true, label: 'Código' }),
          },
        }),
      ],
    }),
  },
  // Drafts are hidden from anonymous readers by ForgeCMS itself (`drafts: true`).
  access: { read: () => true, create: isEditor, update: isEditor, delete: isAdmin },
});

/** Andrii's other projects, on the home page. */
export const projects = defineCollection({
  slug: 'projects',
  locales: ['es', 'en', 'uk'],
  admin: { useAsTitle: 'name' },
  fields: {
    name: defineField.text({ required: true, unique: true, label: 'Nombre' }),
    url: defineField.text({ required: true, label: 'Enlace (https://…)' }),
    summary: defineField.textarea({ localized: true, maxLength: 200, label: 'Qué es' }),
    position: defineField.number({ label: 'Orden' }),
  },
  access: { read: () => true, create: isEditor, update: isEditor, delete: isAdmin },
});

/** What Andrii writes about, on the home page. */
export const topics = defineCollection({
  slug: 'topics',
  locales: ['es', 'en', 'uk'],
  admin: { useAsTitle: 'name' },
  fields: {
    name: defineField.text({ required: true, unique: true, label: 'Nombre' }),
    summary: defineField.textarea({ localized: true, maxLength: 120, label: 'De qué va' }),
    motif: defineField.select({ options: [...TOPIC_MOTIFS], label: 'Dibujo' }),
    tags: defineField.text({ label: 'Etiquetas de Medium, separadas por comas' }),
    articles: defineField.array({
      label: 'Artículos (hasta 3; con menos de 2 se completa por etiquetas)',
      maxRows: 3,
      admin: { layout: 'compact' },
      fields: {
        title: defineField.text({ required: true, label: 'Título' }),
        url: defineField.text({ required: true, label: 'Enlace (https://…)' }),
      },
    }),
    position: defineField.number({ label: 'Orden' }),
  },
  access: { read: () => true, create: isEditor, update: isEditor, delete: isAdmin },
});

export const collections = [users, media, posts, projects, topics];

export const home = defineGlobal({
  slug: 'home',
  locales: ['es', 'en', 'uk'],
  fields: {
    topicsTitle: defineField.text({ localized: true, label: 'Título de los temas' }),
    projectsTitle: defineField.text({ localized: true, label: 'Título de los proyectos' }),
  },
  access: { read: () => true, update: isEditor },
});

/** Last good copy of the Medium feed, written by `blog/medium.ts`. Never served by the API. */
export const mediumFeed = defineGlobal({
  slug: 'medium_feed',
  fields: {
    items: defineField.json(),
    checkedAt: defineField.date({ withTime: true }),
  },
  access: { read: nobody, update: nobody },
});

export const globals = [home, mediumFeed];
