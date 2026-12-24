import type { BlogRuntime } from './runtime';

type Row = Record<'name' | 'es' | 'en' | 'uk', string> & Record<string, unknown>;

const LOCALES = ['es', 'en', 'uk'] as const;

const PROJECTS_TITLE = { es: 'Otros proyectos', en: 'Other projects', uk: 'Інші проєкти' };

/** The words of stack.andersseen.dev. */
const PROJECTS: Row[] = [
  {
    name: 'ForgeCMS',
    url: 'https://forgecms.dev',
    es: 'Un CMS headless code-first y nativo de TypeScript para Angular y Analog, pensado para el edge con Cloudflare D1 y R2.',
    en: 'A code-first, TypeScript-native headless CMS for Angular and Analog, edge-first on Cloudflare D1 and R2.',
    uk: 'Headless CMS у TypeScript за підходом code-first для Angular та Analog, орієнтована на edge з Cloudflare D1 і R2.',
  },
  {
    name: 'Volt UI',
    url: 'https://voltui.dev',
    es: 'Componentes UI accesibles para Angular. Temas, variantes y CLI propio.',
    en: 'Accessible UI components for Angular. Themes, variants and own CLI.',
    uk: 'Доступні UI-компоненти для Angular. Теми, варіанти та власний CLI.',
  },
  {
    name: 'Angular Movement',
    url: 'https://angular-movement.andersseen.dev',
    es: 'Sistema declarativo de animaciones con WAAPI y springs. Scroll, hover, parallax y presencia.',
    en: 'Declarative animation system with WAAPI and springs. Scroll, hover, parallax and presence.',
    uk: 'Декларативна система анімацій з WAAPI та springs. Scroll, hover, parallax та presence.',
  },
  {
    name: 'Quartz',
    url: 'https://quartz-headless.andersseen.dev',
    es: 'Lógica compleja sin opiniones de estilo. Toast, dialogs, overlays, tooltips y más.',
    en: 'Complex logic without styling opinions. Toast, dialogs, overlays, tooltips and more.',
    uk: 'Складна логіка без власних думок щодо стилю. Toast, dialogs, overlays, tooltips та інше.',
  },
  {
    name: 'Etyma',
    url: 'https://etyma.andersseen.dev',
    es: 'i18n tipado con catálogos JSON, MessageFormat 2, rutas localizadas y HTML traducido en SSR.',
    en: 'Typed i18n with JSON catalogs, MessageFormat 2, localized routes and SSR-translated HTML.',
    uk: 'Типізований i18n із JSON-каталогами, MessageFormat 2, локалізованими маршрутами та HTML, перекладеним під час SSR.',
  },
  {
    name: 'Lumen Icons',
    url: 'https://lumen-icons.andersseen.dev',
    es: 'Iconos SVG como componentes Angular. Tree-shakeable, accesibles y con animaciones integradas.',
    en: 'SVG icons as Angular components. Tree-shakeable, accessible and with built-in animations.',
    uk: 'SVG іконки як компоненти Angular. Tree-shakeable, доступні та з вбудованими анімаціями.',
  },
  {
    name: 'Strata',
    url: 'https://strata.andersseen.dev',
    es: 'Server Components y controladores H3 estructurados para Angular y Analog: Angular en el servidor como un modelo coherente.',
    en: 'Server Components and structured H3 controllers for Angular and Analog: server-side Angular as one coherent model.',
    uk: 'Server Components і структуровані H3-контролери для Angular та Analog: серверний Angular як цілісна модель.',
  },
  {
    name: 'Doqs',
    url: 'https://doqs.andersseen.dev',
    es: 'Documentación en Markdown dentro de tu app Angular y Analog, con buscador y componentes vivos.',
    en: 'Markdown docs inside your Angular and Analog app, with search and live components.',
    uk: 'Markdown-документація всередині вашого застосунку на Angular і Analog, з пошуком і живими компонентами.',
  },
];

const medium = (title: string, path: string): { title: string; url: string } => ({
  title,
  url: `https://medium.com/@andriipap/${path}`,
});

const TOPICS_TITLE = { es: 'Sobre qué escribo', en: 'What I write about', uk: 'Про що я пишу' };

const TOPICS: Row[] = [
  {
    name: 'Frontend',
    motif: 'interface',
    tags: 'front-end-development, angular, web-components, web-design',
    es: 'Angular, React, TypeScript, CSS y Web Components.',
    en: 'Angular, React, TypeScript, CSS and Web Components.',
    uk: 'Angular, React, TypeScript, CSS і Web Components.',
    articles: [
      medium(
        'Rethinking Layouts in Tailwind with and-layout: A Cleaner Way to Stack, Align and Space',
        'rethinking-layouts-in-tailwind-with-and-layout-a-cleaner-way-to-stack-align-and-space-becbb6a549df',
      ),
      medium(
        'Don’t Forget CSS in Your Frontend Decisions',
        'dont-forget-css-in-your-frontend-decisions-e4d15909680d',
      ),
    ],
  },
  {
    name: 'Backend',
    motif: 'requests',
    tags: 'backend-development, nodejs, nestjs',
    es: 'Node.js, NestJS, APIs y bases de datos.',
    en: 'Node.js, NestJS, APIs and databases.',
    uk: 'Node.js, NestJS, API і бази даних.',
    articles: [
      medium(
        'Encore 2.0 Is Here. You Can Keep Your Backend Framework.',
        'encore-2-0-is-here-you-can-keep-your-backend-framework-0e9231ea24b3',
      ),
      medium(
        'Why I Built a Headless CMS for Angular Instead of Adapting Another One',
        'why-i-built-a-headless-cms-for-angular-instead-of-adapting-another-one-1d9e2d232898',
      ),
    ],
  },
  {
    name: 'AI',
    motif: 'prompt',
    tags: 'ai-agent, ai, artificial-intelligence, vibe-coding',
    es: 'Agentes que programan, contexto y herramientas.',
    en: 'Coding agents, context and tools.',
    uk: 'Агенти, що програмують, контекст та інструменти.',
    articles: [
      medium(
        'How Much Context Does a Coding Agent Need Before Writing Its First Line?',
        'how-much-context-does-a-coding-agent-need-before-writing-its-first-line-c3ef64f8ef09',
      ),
      medium(
        'The Code Can Be Generated. Understanding It Still Matters',
        'the-code-can-be-generated-understanding-it-still-matters-d2faba083a7f',
      ),
    ],
  },
  {
    name: 'DevOps',
    motif: 'pipeline',
    tags: 'devops, web-hosting, cloudflare, docker',
    es: 'CI/CD, Docker, Cloudflare y despliegues.',
    en: 'CI/CD, Docker, Cloudflare and deployments.',
    uk: 'CI/CD, Docker, Cloudflare і розгортання.',
    articles: [
      medium(
        'You Built an App With AI. Now Where Do You Put It?',
        'you-built-an-app-with-ai-now-where-do-you-put-it-b25ca6aee6c5',
      ),
      medium(
        'Cloudflare Workers in September 2026: What Changed This Week',
        'cloudflare-workers-in-september-2026-what-changed-this-week-3b304218ccaf',
      ),
    ],
  },
  {
    name: 'Home lab',
    motif: 'rack',
    tags: 'homelab, home-lab, self-hosted, self-hosting, raspberry-pi, coolify',
    es: 'Raspberry Pi, Coolify y servidores en casa.',
    en: 'Raspberry Pi, Coolify and servers at home.',
    uk: 'Raspberry Pi, Coolify і домашні сервери.',
    articles: [
      medium(
        'Setting Up Coolify on a Raspberry Pi and Exposing It with Cloudflare Tunnel',
        'setting-up-coolify-on-a-raspberry-pi-and-exposing-it-with-cloudflare-tunnel-4ff9262e4ab2',
      ),
      medium(
        'Raspberry Pi + Coolify + Cloudflare Tunnels: A Simple Yet Powerful Homelab Setup',
        'raspberry-pi-coolify-cloudflare-tunnels-a-simple-yet-powerful-homelab-setup-7a96d3300c97',
      ),
    ],
  },
  {
    name: 'Tech news',
    motif: 'headlines',
    tags: 'technology-news, tech-news',
    es: 'Versiones nuevas y qué cambia con ellas.',
    en: 'New releases and what they change.',
    uk: 'Нові версії та що вони змінюють.',
    articles: [
      medium('What’s New in NestJS 12', 'whats-new-in-nestjs-12-74f588da8ec0'),
      medium(
        'TypeScript 7 Moved Its Compiler to Go. Here’s What Actually Changes',
        'typescript-7-moved-its-compiler-to-go-heres-what-actually-changes-8adac3803b2d',
      ),
    ],
  },
];

/** First content of the home page. Each list is written once: later edits and deletions stay. */
export async function seedHome(runtime: BlogRuntime): Promise<void> {
  await seedList(runtime, 'projects', PROJECTS, 'projectsTitle', PROJECTS_TITLE);
  await seedList(runtime, 'topics', TOPICS, 'topicsTitle', TOPICS_TITLE);
  await updateMovedLinks(runtime);
}

/** The first content linked these two to the stack's site. Can go once production has run it. */
const MOVED: Record<string, string> = {
  'https://stack.andersseen.dev/quartz': 'https://quartz-headless.andersseen.dev',
  'https://stack.andersseen.dev/lumen-icons': 'https://lumen-icons.andersseen.dev',
};

async function updateMovedLinks(runtime: BlogRuntime): Promise<void> {
  const where = { url: { in: Object.keys(MOVED) } };
  const { docs } = await runtime.find({ collection: 'projects', where });
  for (const { id, url } of docs) {
    const data = { url: MOVED[String(url)] };
    await runtime.update({ collection: 'projects', id: String(id), data });
  }
}

async function seedList(
  runtime: BlogRuntime,
  collection: string,
  rows: Row[],
  titleField: string,
  title: Record<(typeof LOCALES)[number], string>,
): Promise<void> {
  if ((await runtime.getGlobalDocument({ global: 'home' }))?.[titleField]) return;

  for (const [position, { es, en, uk, ...data }] of rows.entries()) {
    try {
      const { id } = await runtime.create({
        collection,
        data: { ...data, position, summary: es },
        locale: 'es',
      });
      for (const [locale, summary] of Object.entries({ en, uk })) {
        await runtime.update({ collection, id: String(id), data: { summary }, locale });
      }
    } catch (error) {
      // Two isolates can start together; the unique name lets only one of them write each row.
      if ((await runtime.count({ collection, where: { name: { eq: data.name } } })) === 0)
        throw error;
    }
  }
  for (const locale of LOCALES) {
    await runtime.updateGlobalDocument({
      global: 'home',
      data: { [titleField]: title[locale] },
      locale,
    });
  }
}
