import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const POST = '/blog/building-this-blog-as-a-product';
const POST_TITLE = 'Building This Blog As A Product';

/** Fails a test when the page logs an error, hydration mismatches included. */
function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    // Medium's images are not ours to test, and CI may not reach them.
    if (message.type() === 'error' && !message.text().includes('Failed to load resource')) {
      errors.push(message.text());
    }
  });
  return errors;
}

for (const [prefix, lang, ogLocale] of [
  ['', 'es', 'es_ES'],
  ['/en', 'en', 'en_US'],
  ['/uk', 'uk', 'uk_UA'],
] as const) {
  test(`${lang}: home, index and article are rendered on the server`, async ({ page, request }) => {
    const errors = collectErrors(page);
    for (const path of [prefix || '/', `${prefix}/blog`, `${prefix}${POST}`]) {
      const html = await (await request.get(path)).text();
      expect(html).toContain(`<html lang="${lang}"`);
      // Home opens with the newest article, which is Medium's when its feed answers.
      expect(html).toContain(path.includes('/blog') ? POST_TITLE : '<app-latest-posts');
      // An untranslated message renders as its key.
      expect(html).not.toMatch(/>\s*(?:nav|home|blog|footer)\.[a-z]+\w*\s*</i);

      await page.goto(path);
      const canonical = `https://andersseen.dev${path}`;
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', canonical);
      await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', ogLocale);
      const hreflangs = await page
        .locator('link[rel=alternate][hreflang]')
        .evaluateAll(links => links.map(link => link.getAttribute('hreflang')));
      expect(hreflangs.sort()).toEqual(['en', 'es', 'uk', 'x-default']);
    }
    expect(errors).toEqual([]);
  });
}

test('the article keeps its structured data and image', async ({ page }) => {
  await page.goto(POST);
  await expect(page.getByRole('heading', { level: 1, name: POST_TITLE })).toBeVisible();
  await expect(page.locator('article img').first()).toBeVisible();
  const data = await page.locator('#structured-data').textContent();
  expect(data).toContain('"BlogPosting"');
  expect(data).toContain('"BreadcrumbList"');
});

test('switching language keeps the page, the query and the hash', async ({ page }) => {
  await page.goto(`${POST}?from=test#top`);
  await page.getByTestId('language').click();
  await page.getByTestId('language-uk').click();
  await expect(page).toHaveURL(`/uk${POST}?from=test#top`);
  await expect(page.locator('html')).toHaveAttribute('lang', 'uk');
  await page.getByTestId('language').click();
  await page.getByTestId('language-es').click();
  await expect(page).toHaveURL(`${POST}?from=test#top`);
});

test('the theme survives a reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.getByTestId('theme').click();
  await expect(page.getByTestId('theme')).toHaveAttribute('aria-checked', 'true');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByTestId('theme')).toHaveAttribute('aria-checked', 'true');
});

test('the index can be searched', async ({ page }) => {
  await page.goto('/blog');
  const search = page.getByRole('searchbox');
  await search.fill('building product');
  await expect(page.locator('app-post-link')).toHaveCount(1);
  await search.fill('zzzz');
  await expect(page.locator('app-post-link')).toHaveCount(0);
  await expect(page.getByRole('status')).not.toBeEmpty();
});

test('a search typed before the page is interactive is kept', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>(resolve => (release = resolve));
  await page.route('**/*.js', async route => {
    await held;
    await route.continue();
  });
  await page.goto('/blog', { waitUntil: 'commit' });
  await page.getByRole('searchbox').fill('zzzz');
  release();
  await expect(page.locator('app-post-link')).toHaveCount(0);
  await expect(page.getByRole('searchbox')).toHaveValue('zzzz');
});

test('unknown pages and articles answer 404 and are not indexed', async ({ page }) => {
  for (const path of ['/nope', '/en/blog/nope']) {
    expect((await page.goto(path))?.status()).toBe(404);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
});

test('old addresses still lead somewhere', async ({ request }) => {
  const response = await request.get('/ua/blog/', { maxRedirects: 0 });
  expect(response.status()).toBe(301);
  expect(response.headers()['location']).toMatch(/\/uk\/blog$/);
});

test('feed and sitemap list the article', async ({ request }) => {
  expect(await (await request.get('/rss.xml')).text()).toContain(`https://andersseen.dev${POST}<`);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain(`<loc>https://andersseen.dev/uk${POST}</loc>`);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`no accessibility violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const path of ['/', '/blog', POST, '/nope']) {
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      expect(violations.map(v => `${path} ${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
    }
  });
}

test('nothing overflows a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ['/', '/uk', '/uk/blog', `/uk${POST}`]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
});

test('the hero fills one screen and leads to the latest articles', async ({ page }) => {
  await page.goto('/');
  const hero = await page.locator('.hero').boundingBox();
  expect(hero?.y).toBe(0);
  expect(hero?.width).toBe(await page.evaluate(() => document.documentElement.clientWidth));
  expect(hero?.height).toBeGreaterThanOrEqual(page.viewportSize()?.height ?? 0);
  await page.locator('.hero a').click();
  await expect(page.locator('#latest')).toBeInViewport();
});

test('the cloth moves, except with reduced motion', async ({ page }) => {
  for (const [reducedMotion, moves] of [
    ['no-preference', true],
    ['reduce', false],
  ] as const) {
    await page.emulateMedia({ reducedMotion });
    await page.goto('/', { waitUntil: 'networkidle' });
    const canvas = page.locator('.code-drape canvas');
    // Its own backing size replaces the default one when WebGL starts.
    await expect(canvas).not.toHaveJSProperty('width', 300);
    const before = await canvas.screenshot();
    await page.waitForTimeout(1500);
    expect(before.equals(await canvas.screenshot())).toBe(!moves);
  }
});

test('at rest, the picture is level with its title', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const rows = page.locator('.latest-row');
  for (const row of await rows.all()) {
    // Off centre on purpose: a reader rarely stops exactly at the middle.
    await row.evaluate(element => {
      const box = element.getBoundingClientRect();
      const middle = scrollY + box.top + box.height / 2 - innerHeight / 2;
      scrollTo({ top: middle + box.height * 0.3, behavior: 'instant' });
    });
    await expect
      .poll(() =>
        page.evaluate(() => {
          const middle = (selector: string) => {
            const box = document.querySelector(selector)?.getBoundingClientRect();
            return box ? box.top + box.height / 2 : NaN;
          };
          return Math.abs(middle('.latest-frame') - middle('.latest-active'));
        }),
      )
      .toBeLessThan(2);
  }
});

test('the way back to the top shows going down and hides going up', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const button = page.locator('app-back-to-top a');
  await expect(button).toBeHidden();
  await page.mouse.wheel(0, 1200);
  await expect(button).toBeVisible();
  await page.mouse.wheel(0, -200);
  await expect(button).toBeHidden();
  await page.mouse.wheel(0, 200);
  await button.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test('Tab uncovers the footer', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const link = page.locator('app-site-footer a').first();
  await link.focus();
  await expect
    .poll(() =>
      link.evaluate(element => {
        const box = element.getBoundingClientRect();
        const top = document.elementFromPoint(box.left + 5, box.top + box.height / 2);
        return element.contains(top);
      }),
    )
    .toBe(true);
});

test('the language menu marks one option and the current language', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByTestId('language').click();
  await expect(page.getByTestId('language-es')).toHaveAttribute('aria-current', 'true');
  await expect(page.getByTestId('language-es').locator('svg')).toBeVisible();
  const rest = await page
    .getByTestId('language-en')
    .evaluate(e => getComputedStyle(e).backgroundColor);
  await page.getByTestId('language-uk').hover();
  const colours = await page
    .locator('.language-option')
    .evaluateAll(options => options.map(option => getComputedStyle(option).backgroundColor));
  expect(colours.filter(colour => colour !== rest)).toHaveLength(1);
});

test('changing the language in the live examples keeps the place', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const english = page.locator('app-specimens').getByRole('button', { name: 'EN' });
  await english.scrollIntoViewIfNeeded();
  await english.click();
  await expect(page).toHaveURL(/\/en$/);
  await page.waitForTimeout(500);
  await expect(english).toBeInViewport();
  await expect(english).toHaveAttribute('aria-pressed', 'true');
});

test('the skip link moves focus to the content', async ({ page }) => {
  await page.goto('/blog');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/blog#main-content');
  await expect(page.locator('#main-content')).toBeFocused();
});
