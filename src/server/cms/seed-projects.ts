import type { BlogRuntime } from './runtime';

const LOCALES = ['es', 'en', 'uk'] as const;

const TITLE = { es: 'Otros proyectos', en: 'Other projects', uk: 'Інші проєкти' };

/** The words of stack.andersseen.dev. */
const PROJECTS = [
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
    url: 'https://stack.andersseen.dev/quartz',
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
    url: 'https://stack.andersseen.dev/lumen-icons',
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

/** First content of the projects section. Written once: what is edited or deleted later stays so. */
export async function seedProjects(runtime: BlogRuntime): Promise<void> {
  if ((await runtime.getGlobalDocument({ global: 'home' }))?.['projectsTitle']) return;

  for (const [position, { name, url, ...summary }] of PROJECTS.entries()) {
    try {
      const { id } = await runtime.create({
        collection: 'projects',
        data: { name, url, position, summary: summary.es },
        locale: 'es',
      });
      for (const locale of LOCALES.slice(1)) {
        await runtime.update({
          collection: 'projects',
          id: String(id),
          data: { summary: summary[locale] },
          locale,
        });
      }
    } catch (error) {
      // Two isolates can start together; the unique name lets only one of them write each project.
      const where = { name: { eq: name } };
      if ((await runtime.count({ collection: 'projects', where })) === 0) throw error;
    }
  }
  for (const locale of LOCALES) {
    await runtime.updateGlobalDocument({
      global: 'home',
      data: { projectsTitle: TITLE[locale] },
      locale,
    });
  }
}
