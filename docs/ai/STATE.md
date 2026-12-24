# STATE

> 2026-12-23. Migrated from Astro to AnalogJS + ForgeCMS (ADR-008) and deployed.

## Design

- The hero is one screen: a grid of code characters lit by flowing folds, like silk
  (`src/app/home/drape-renderer.ts`, plain WebGL 2). Loose particles in 3D were tried first and looked
  broken on tall windows. It follows noise, not a cycle, and starts at a random point. It stops off screen, in
  hidden tabs and with reduced motion. Andrii does not want his name or self-praise there.
- Home shows the latest articles as large titles with one changing picture. The bento grid is only for
  `/blog`: home must not repeat it. The picture never moves by itself: sliding it to its title
  was tried and felt dizzying.
- "What I write about" on home: the `topics` collection. A topic shows up to
  three articles chosen in the admin; with fewer than two, the newest that share one of its Medium tags
  fill it. No article is in two topics. Medium's feed only has the last ten.
- Medium's covers go through `/covers/` because its image server sets third-party cookies.
- CSP: a nonce per response. `vite.config.ts` puts a placeholder in the template and
  `plugins/csp-nonce.ts` replaces it. A new inline script goes in `index.html`; nothing else runs.
- Home ends with Andrii's other projects, from the `projects` collection and the `home` global of
  ForgeCMS (first content in `seed-home.ts`). Strips of the hero's cloth that open on hover or focus.
- The page lies over the footer and uncovers it at the end (`.curtain`).
- Dark is honey on ink. Light is the reverse: honey as a field, ink for text and actions.
- Article tiles carry `on-cover`, which gives them the dark tokens in both themes.
- Medium's covers are GIFs about 480 px wide. Do not show one much larger in colour.

## Known issues

- The back-to-top button borrows `error.backToHome` as its name; it deserves a key of its own in Glossa.
- The hero has no pause button (WCAG 2.2.2); it needs a label in Glossa.
- Atkinson has no Cyrillic, so Ukrainian text falls back to the system font.
- CPU time per request on the free plan has not been measured.
- Medium serves animated GIF covers at full size, several MB each. They load lazily, except the first.
- The social card is an SVG, which most networks do not show.
- Cards load images from Medium's CDN, which sets a third-party cookie.
- The imported article still describes the Astro site.

## Upstream findings

- **ForgeCMS** `<forge-rich-text>` adds a space around every run of text, so "`code`, more" renders as
  "code , more". The template of the marks component has whitespace around `{{ line }}`.
- **ForgeCMS** rich text has no code blocks. Worked around with a `code` block.
- **ForgeCMS** `createForgeHandler` takes no upload limits.
- **ForgeCMS** the docs recommend Analog 3, but `@etyma/analog` 1.1 requires Analog 2.
- **ForgeCMS** localized rich text (1.12) is not on npm yet; articles here have one language.
- **Etyma** a locale cannot be served under another prefix (`uk` at `/ua`), as `@etyma/astro` could.
- **Etyma** `() => import('./es.json')` renders keys instead of text when
  `wrangler pages dev` bundles the Worker: esbuild inlines the import as an object without `Symbol.toStringTag` or `__esModule`, which
  `toMessageSource` needs to unwrap `default`. Here the loaders unwrap it themselves.
- **Volt UI** mixes `card`, `border` and `input` in oklch, so a warm dark palette gets maroon cards.
  Overridden in `src/styles.css`; the portfolio needed the same fix.
- **Angular Movement** `[moveScroll]` measures the element it moves, so moving it changes its own progress; and
  the attribute alone does not compile, though its input is optional.
- **Volt UI**: the menu option under the mouse or focus uses `--muted`, almost the same as the menu
  itself (WCAG 1.4.11); overridden in `.language-option`. `--surface-elevated` mixes in oklch and turns
  warm dark palettes purple; set by hand in `src/styles.css`.
- **Lumen Icons** npm has 0.3.1, whose `size` takes a few fixed values; any size is 0.4.0.
- **Analog** Nitro's `_routes.json` for Pages lists `/public/…` paths that match nothing.

## Backlog

- Email subscriptions, with Andersend.
- Articles for subscribers only: ForgeCMS sign-in by emailed code and an `access.read` rule.
- Articles translated per language, once ForgeCMS 1.12 is published.
