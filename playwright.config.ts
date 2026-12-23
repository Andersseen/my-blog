import { defineConfig, devices } from '@playwright/test';

import { SETUP_TOKEN } from './tests/e2e/admin';

const isCI = Boolean(process.env['CI']);
const chrome = process.env['CHROME_PATH'];

/** Runs against the real build in local workerd, with an empty D1 and R2 every time. */
export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:4322',
    trace: 'retain-on-failure',
    launchOptions: {
      // Draws WebGL on machines without a graphics card.
      args: ['--enable-unsafe-swiftshader'],
      ...(chrome && { executablePath: chrome }),
    },
  },
  webServer: {
    command:
      'rm -rf .wrangler/e2e && wrangler pages dev --port 4322 --persist-to .wrangler/e2e ' +
      `--binding AUTH_SECRET=e2e-only-secret-of-at-least-32-bytes --binding SETUP_TOKEN=${SETUP_TOKEN}`,
    url: 'http://127.0.0.1:4322/robots.txt',
    timeout: 120_000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
