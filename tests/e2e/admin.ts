import type { Page } from '@playwright/test';

/** Local-only values: they exist in the throwaway database of the test server. */
export const SETUP_TOKEN = 'e2e-only-setup-token';
export const ADMIN = { email: 'admin@example.com', password: 'e2e-only-Password-1' };

export async function signIn(page: Page): Promise<void> {
  // 201 the first time, 409 afterwards.
  await page.request.post('/api/auth/bootstrap', {
    headers: { 'x-forge-setup-secret': SETUP_TOKEN },
    data: ADMIN,
  });
  await page.goto('/admin');
  await page.locator('input[type=email]').fill(ADMIN.email);
  await page.locator('input[type=password]').fill(ADMIN.password);
  await page.locator('button[type=submit]').click();
  await page.waitForURL('**/admin/dashboard');
}
