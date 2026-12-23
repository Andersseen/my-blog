# AGENTS.md — Operating manual

**my-blog** is the personal blog of Andrii Pap, at https://andersseen.dev. AnalogJS 2 + Angular 22,
rendered on the server on Cloudflare Pages, with ForgeCMS (D1 + R2) as its CMS.

Read [docs/ai/ARCHITECTURE.md](docs/ai/ARCHITECTURE.md) before touching code and
[docs/ai/STATE.md](docs/ai/STATE.md) always. [docs/ai/CONTEXT.md](docs/ai/CONTEXT.md) says why the
project exists; [docs/adr/README.md](docs/adr/README.md) records the decisions.

## Commands

```bash
pnpm dev         # in-memory content
pnpm build       # reads Glossa; GLOSSA_CATALOGS_DIR builds offline
pnpm preview     # last build in local workerd, with local D1 and R2 (needs .dev.vars)
pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e   # before calling anything done
```

`pnpm dev` writes to `dist/`: build again before `pnpm preview` or `pnpm test:e2e`.

## Rules

1. **Dogfooding is the point.** Use Volt UI, Quartz, Lumen Icons, Angular Movement, Etyma and
   ForgeCMS from npm. When one falls short, note it in STATE.md under "Upstream findings" and fix it
   there; do not fork it here.
2. **Public pages import Volt from `@voltui/components/quartz`.** The admin brings the default entry;
   mixing them in public code makes every reader download both engines.
3. **Server code stays in `src/server` and in `*.server.ts`.** Components never import from it. The
   only thing shared is `src/app/blog/models.ts`.
4. **Public reads go through `PUBLIC`** (`src/server/blog/posts.ts`), so ForgeCMS access rules apply
   and drafts never leave. The Local API skips them by default.
5. **Schema changes** reach the production database on the next request. Read ForgeCMS's
   schema-upgrades guide first: a rename, a new required field or `localized` needs a migration.
6. **Text lives in Glossa** (project `my-blog`; source `es`, plus `en` and `uk`). Create keys through
   its MCP (`.mcp.json`, `GLOSSA_TOKEN`), then build once to refresh `etyma.generated.ts` and commit
   it. No hardcoded UI text, no catalogs in the repo, never the token.
7. **Links** use `i18n.path('/blog')` on a logical path. Never write a language prefix by hand.
8. **Colours** only through the tokens in `src/styles.css`, in both the light and the dark block.
9. **`public/sw.js` stays.** It removes a service worker that old visitors still have. Never add a
   `fetch` handler or caching to it.
10. pnpm only. Conventional Commits. `main` deploys to production.

Accessibility is WCAG 2.1 AA and is checked by axe on every page in both themes; pages must work at
320 px, by keyboard and with reduced motion.
