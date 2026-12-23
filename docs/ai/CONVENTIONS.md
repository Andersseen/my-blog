# CONVENTIONS

- Prettier decides the format (`.prettierrc`). TypeScript and templates are strict; no `any`.
- Standalone components, `OnPush`, signals, zoneless. Inline templates. Files in `kebab-case.ts`.
- Pages are thin: a `*.page.ts`, plus a `*.server.ts` whose `load` calls `src/server/blog`. Logic goes
  in pure functions with a unit test.
- Components call `injectAppI18n()`; its return type is inferred on purpose, so `t()` checks each
  key's parameters.
- Every page calls `SeoService.set()` in an `effect`, so its metadata follows the language.
- Dates print in UTC (`formatDate`), so the server and the browser agree.
- Comments say why, not what.
- Unit tests in `tests/unit` never touch the network. Browser tests in `tests/e2e` run against the
  real build.
