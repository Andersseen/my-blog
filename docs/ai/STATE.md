# STATE

> 2026-12-23. Migrated from Astro to AnalogJS + ForgeCMS (ADR-008). Not deployed yet.

## Before the first deploy

- Production still needs `AUTH_SECRET` and `SETUP_TOKEN`. See "First deploy" in the README.
- Not verified, because it needs the real account: reading Medium's feed from Cloudflare's network,
  and CPU time per request on the free plan.

## Known issues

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
- **Lumen Icons** npm has 0.3.1, whose `size` takes a few fixed values; any size is 0.4.0.
- **Analog** Nitro's `_routes.json` for Pages lists `/public/…` paths that match nothing.

## Backlog

- Email subscriptions, with Andersend.
- Articles for subscribers only: ForgeCMS sign-in by emailed code and an `access.read` rule.
- Articles translated per language, once ForgeCMS 1.12 is published.
