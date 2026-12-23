# ARCHITECTURE

```
reader ─► Cloudflare Pages ─┬─ /assets, /fonts, /images … static files (build/pages-routes.mjs)
                            └─ Worker (Nitro)
                                 ├─ middleware      security headers, old URLs
                                 ├─ /api/**         ForgeCMS HTTP API ─► /admin
                                 ├─ /rss.xml, /sitemap.xml
                                 └─ pages           Angular SSR ◄─ *.server.ts ◄─ src/server/blog
                                                                                    ├─ ForgeCMS Local API ─► D1, R2
                                                                                    └─ Medium feed (saved in D1)
```

## Content

`src/server/cms/collections.ts` is the model: `users`, `media` (uploads) and `posts`.

- `posts` has drafts and versions. Its `body` is a list of blocks: `text` (rich text, images from
  `media`) and `code`. They are separate because ForgeCMS rich text has no code blocks.
- An article has one text, shown in every language; only the interface is translated.
- `blog/posts.ts` turns documents into the plain shapes of `src/app/blog/models.ts`. Code is
  highlighted there, so readers download no highlighter.
- `blog/medium.ts` keeps the last good Medium feed in the `medium_feed` global and asks again after
  30 minutes. If Medium fails, the saved copy is served.

`cms/runtime.ts` builds one runtime per isolate, on the first request: D1 and R2 in any build, memory
only under `pnpm dev` and in pull request previews (`CMS_STORAGE`). A production build without its bindings fails with 503; it never falls back to memory.
`cms/seed.ts` imports the article of the old site, only while there is no administrator.

## Languages

Etyma decides the language from the URL: `es` has no prefix, `en` and `uk` do. The same page files
serve the three. Glossa's catalogs are fetched while building (`build/glossa-catalogs.ts`) and
bundled, so the site does not depend on Glossa at runtime and a text change needs a deploy.

`/ua` was the Ukrainian prefix of the Astro site. Etyma has no route aliases, so it is now `/uk`, with
301s from the old addresses (`src/server/blog/redirects.ts`).

## Admin

`/admin` is ForgeCMS's own admin, in Spanish, rendered only in the browser and loaded only there.
`/api/v1/media` has its own file to put limits on uploads, which the catch-all handler cannot take.
Sign-up is off; the first administrator needs `SETUP_TOKEN`.

## Theme

`src/styles.css` defines the Volt palette `andersseen`, light and dark. The inline script in
`index.html` applies the saved theme before first paint; `ThemeService` owns it afterwards.
