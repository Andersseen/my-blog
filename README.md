# andersseen.dev

Personal blog of Andrii Pap. Articles are written in its own CMS and listed together with the ones
published on Medium, in Spanish, English and Ukrainian.

It is also the first production consumer of the author's Angular ecosystem:

| Piece                                                                                  | Job here                                                            |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| [AnalogJS](https://analogjs.org) 2 + Angular 22                                        | Pages rendered on the server, zoneless, on Cloudflare Pages         |
| [ForgeCMS](https://github.com/Andersseen/ForgeCMS)                                     | Content, drafts, versions, uploads, sessions and the `/admin` panel |
| [Volt UI](https://github.com/Andersseen/volt-ui)                                       | Components and theme, with a palette of its own (`andersseen`)      |
| [Quartz](https://github.com/Andersseen/quartz)                                         | Headless behaviour under Volt on the public pages                   |
| [Angular Movement](https://github.com/Andersseen/angular-movement)                     | Reveal and hover motion                                             |
| [Lumen Icons](https://github.com/Andersseen/lumen-icons)                               | Icons                                                               |
| [Etyma](https://github.com/Andersseen/etyma) + [Glossa](https://glossa.andersseen.dev) | Typed translations, and where they are written                      |

## Develop

Node 22.22 or newer, and pnpm 10.

```bash
pnpm install
pnpm dev            # http://localhost:5173, content in memory
```

To work with a real database, use the production build in local workerd:

```bash
cp .dev.vars.example .dev.vars
pnpm build && pnpm preview      # http://127.0.0.1:4321, local D1 and R2
pnpm admin:create               # first administrator; SETUP_TOKEN is in .dev.vars
```

| Command          | What it does                                                    |
| ---------------- | --------------------------------------------------------------- |
| `pnpm typecheck` | Strict templates and types                                      |
| `pnpm test`      | Unit tests                                                      |
| `pnpm test:e2e`  | Playwright + axe against the last build, with an empty database |

The build reads Glossa. Without network, point `GLOSSA_CATALOGS_DIR` to a folder with `es.json`,
`en.json` and `uk.json`.

## Environments

| Environment  | When                 | Address                                     | Content              |
| ------------ | -------------------- | ------------------------------------------- | -------------------- |
| `preview`    | Every pull request   | `https://pr-<number>.my-blog-6vo.pages.dev` | In memory, from seed |
| `production` | Every push to `main` | https://andersseen.dev                      | D1 and R2            |

Both need `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, as environment or repository secrets.

## First deploy

Do this once, **before** merging to `main` (which deploys).

```bash
pnpm wrangler d1 create my-blog              # paste the id into wrangler.toml
pnpm wrangler r2 bucket create my-blog-media
pnpm wrangler pages secret put AUTH_SECRET --project-name my-blog   # openssl rand -base64 48
pnpm wrangler pages secret put SETUP_TOKEN --project-name my-blog   # openssl rand -hex 24
```

After the deploy:

```bash
pnpm admin:create https://andersseen.dev
pnpm wrangler pages secret delete SETUP_TOKEN --project-name my-blog
pnpm wrangler delete --name my-blog-medium-sync   # the old cron Worker, no longer used
```

Tables are created on the first request. The article that used to live in `src/content/blog` is
imported then too.

## Documentation

[AGENTS.md](AGENTS.md) (rules) · [architecture](docs/ai/ARCHITECTURE.md) ·
[state and backlog](docs/ai/STATE.md) · [decisions](docs/adr/README.md)

## License

MIT © Andrii Pap
