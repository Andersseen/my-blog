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

The D1 database `my-blog` and the R2 bucket `my-blog-media` already exist. Do this once, **before** merging to `main` (which deploys).

```bash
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

## Sign in with a code by email

The admin can email a six-digit code instead of asking for the password, which keeps working.
[Andersend](https://github.com/Andersseen/andersend) sends it.

1. In the Andersend repository, create a key for this blog. It is shown once:
   `pnpm api-key:create --name my-blog-prod --project-slug my-blog --project-name "Blog" --preset sender --remote`
2. Here: `pnpm wrangler pages secret put ANDERSEND_API_KEY --project-name my-blog`, and deploy again.

On Cloudflare's free plan the email only reaches addresses verified in the account. If none arrives,
look at the message in Andersend first: here only a refusal is logged.

## Documentation

[AGENTS.md](AGENTS.md) (rules) · [architecture](docs/ai/ARCHITECTURE.md) ·
[state and backlog](docs/ai/STATE.md) · [decisions](docs/adr/README.md)

## License

MIT © Andrii Pap
