import type { UsersCollectionAuthAdapter } from '@forge-cms/auth';
import { handleLoginCodeRequest, handleLoginCodeVerify } from '@forge-cms/runtime';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { loginEmailSender } from '../../src/server/cms/login-email';
import { getCms, type BlogRuntime, type ServerEnv } from '../../src/server/cms/runtime';

const EMAIL = 'editor@example.com';
const env: ServerEnv = {
  CMS_STORAGE: 'memory',
  ANDERSEND_API_KEY: 'key',
};

const post = (path: string, body: object) => ({
  request: new Request(`https://blog.test/api/auth/login-code/${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://blog.test' },
    body: JSON.stringify(body),
  }),
  env,
});

describe('login code', () => {
  let runtime: BlogRuntime;
  const andersend = vi.fn<typeof fetch>();
  const sent = () =>
    JSON.parse(String(andersend.mock.calls.at(-1)?.[1]?.body)) as { subject: string; text: string };

  beforeEach(async () => {
    andersend.mockReset();
    andersend.mockImplementation(async () =>
      Response.json({ id: 'id', status: 'queued' }, { status: 202 }),
    );
    vi.stubGlobal('fetch', andersend);
    runtime = (await getCms(env)).runtime;
  });
  afterEach(() => vi.unstubAllGlobals());

  it('signs in with the code from the email, once', async () => {
    await (runtime.adapters.auth as UsersCollectionAuthAdapter).createUser({
      email: EMAIL,
      password: 'a-long-password',
      role: 'admin',
    });

    expect(
      (await handleLoginCodeRequest(post('request', { email: EMAIL }), { runtime })).status,
    ).toBe(200);
    const message = sent();
    expect(message).toMatchObject({ to: [EMAIL], sensitive: true, expiresInSeconds: 600 });
    const code = /\b\d{6}\b/.exec(message.text)?.[0];
    expect(code).toBeDefined();
    expect(message.subject).not.toContain(code);

    const verify = () => handleLoginCodeVerify(post('verify', { email: EMAIL, code }), { runtime });
    const signedIn = await verify();
    expect(signedIn.status).toBe(200);
    expect(signedIn.headers.get('set-cookie')).toMatch(/HttpOnly/i);
    expect((await verify()).ok).toBe(false);
  });

  it('answers the same to an unknown address and sends nothing', async () => {
    const response = await handleLoginCodeRequest(post('request', { email: 'x@example.com' }), {
      runtime,
    });
    expect(response.status).toBe(200);
    expect(andersend).not.toHaveBeenCalled();
  });

  it('stays off without a key', () => {
    expect(loginEmailSender({})).toBeNull();
  });

  it('reports a refused email without its content', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    andersend.mockImplementation(async () =>
      Response.json({ error: { code: 'forbidden', message: EMAIL } }, { status: 403 }),
    );
    await expect(
      loginEmailSender(env)?.send({ to: EMAIL, subject: 's', text: '123456' }),
    ).rejects.toThrow();
    expect(String(log.mock.calls)).toContain('403');
    expect(String(log.mock.calls)).not.toMatch(/123456|editor@/);
    log.mockRestore();
  });
});
