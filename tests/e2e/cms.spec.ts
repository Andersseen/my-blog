import { expect, test } from '@playwright/test';

import { signIn } from './admin';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

test('an article written in the admin goes from draft to the public site', async ({
  page,
  browser,
}) => {
  const visitor = await (await browser.newContext()).newPage();
  await signIn(page);

  await page.goto('/admin/collections/posts/new');
  const editor = page.getByRole('dialog');
  await editor.getByLabel('Título').fill('Escrito en ForgeCMS');
  await editor.getByLabel('Slug (URL)').fill('escrito-en-forgecms');
  await editor.getByLabel('Descripción').fill('Un artículo de prueba.');
  await editor.getByLabel('Fecha de publicación').fill('2026-12-23');

  await editor.getByRole('group', { name: 'Portada' }).locator('input[type=file]').setInputFiles({
    name: 'cover.png',
    mimeType: 'image/png',
    buffer: PNG,
  });
  await expect(editor.getByRole('group', { name: 'Portada' })).toContainText('cover.png');

  const addBlock = editor.getByRole('button', { name: 'Añadir bloque a Contenido' });
  await addBlock.click();
  await editor.locator('[contenteditable=true]').fill('Hola desde el editor.');
  await editor.getByLabel('Tipo de bloque que añadir a Contenido').selectOption('Código');
  await addBlock.click();
  const code = editor.getByRole('group', { name: 'Bloque Código 2 de 2' });
  await code.getByLabel('Lenguaje').selectOption('typescript');
  await code.getByRole('textbox', { name: /^Código/ }).fill('const cms = "forge";');
  await editor.getByRole('button', { name: 'Crear' }).click();
  await expect(editor).toBeHidden();

  // A draft is nobody's business yet.
  expect((await visitor.goto('/blog/escrito-en-forgecms'))?.status()).toBe(404);
  expect(await (await visitor.request.get('/api/v1/posts')).text()).not.toContain('escrito-en');

  await page.getByRole('button', { name: /^Publicar Escrito en ForgeCMS/ }).click();
  await expect(
    page.getByRole('button', { name: /^Despublicar Escrito en ForgeCMS/ }),
  ).toBeVisible();

  expect((await visitor.goto('/en/blog/escrito-en-forgecms'))?.status()).toBe(200);
  await expect(visitor.getByText('Hola desde el editor.')).toBeVisible();
  await expect(visitor.locator('.code .token.keyword')).toHaveText('const');
  const cover = visitor.locator('article img').first();
  await expect.poll(() => cover.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1);
});

test('strangers cannot write, upload or administer', async ({ request }) => {
  const headers = { origin: 'http://127.0.0.1:4322' };
  const post = await request.post('/api/v1/posts', { headers, data: { title: 'x' } });
  expect(post.status()).toBe(401);
  const upload = await request.post('/api/v1/media', {
    headers,
    multipart: { file: { name: 'a.png', mimeType: 'image/png', buffer: PNG } },
  });
  expect(upload.status()).toBe(401);
  expect((await request.get('/api/auth/users')).status()).toBe(401);
  expect((await request.get('/api/v1/globals/medium_feed')).status()).toBe(401);
  expect((await request.post('/api/auth/signup', { headers, data: {} })).status()).toBe(404);
});
