import { createInterface } from 'node:readline/promises';

/**
 * Creates the first ForgeCMS administrator. Works once per installation.
 *
 *   pnpm admin:create                          # local `pnpm preview`
 *   pnpm admin:create https://andersseen.dev   # production
 */
const site = process.argv[2] ?? 'http://127.0.0.1:4321';
const prompt = createInterface({ input: process.stdin, output: process.stdout });
const email = await prompt.question('Email: ');
const password = await prompt.question('Password: ');
const token = await prompt.question('SETUP_TOKEN: ');
prompt.close();

const response = await fetch(new URL('/api/auth/bootstrap', site), {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    origin: new URL(site).origin,
    'x-forge-setup-secret': token,
  },
  body: JSON.stringify({ email, password }),
});
if (!response.ok) {
  console.error(`${response.status}: ${await response.text()}`);
  process.exit(1);
}
console.log(`Done. Sign in at ${new URL('/admin', site)}`);
