import type { EmailMessage, EmailSender, LoginCodeEmailTemplate } from '@forge-cms/core';

export interface EmailEnv {
  /** A key of ours with the `sender` preset: it can send and nothing else. */
  ANDERSEND_API_KEY?: string;
}

/** How long a code works. Andersend gives up on the email at the same moment. */
export const LOGIN_CODE_SECONDS = 600;

/** Has to be in Andersend's `ALLOWED_SENDERS`. */
const FROM = 'Andersseen <no-reply@andersseen.dev>';

/**
 * Andersend over HTTP; its SDK is not on npm yet. `null` without a key, and then only the password
 * signs in. An accepted email is queued, not delivered: Andersend's dashboard tells what became of it.
 */
export function loginEmailSender(env: EmailEnv): EmailSender | null {
  const key = env.ANDERSEND_API_KEY;
  if (!key) return null;

  return {
    async send({ to, subject, text, html }: EmailMessage) {
      const response = await fetch('https://api.mail.andersseen.dev/v1/emails', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${key}`,
          'content-type': 'application/json',
          // ForgeCMS sends each code once, so every call is a message of its own.
          'idempotency-key': crypto.randomUUID(),
        },
        body: JSON.stringify({
          from: FROM,
          to: [to],
          subject,
          text,
          html,
          // Never readable in Andersend, and erased once sent.
          sensitive: true,
          expiresInSeconds: LOGIN_CODE_SECONDS,
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) {
        // Only the status: the message holds the code, and ForgeCMS keeps addresses out of the logs.
        console.error(`Andersend refused the login email: HTTP ${response.status}`);
        throw new Error('Login email refused');
      }
      const { id } = (await response.json()) as { id: string };
      return { id };
    },
  };
}

export const loginEmail: LoginCodeEmailTemplate = ({ code, expiresInMinutes }) => ({
  subject: 'Tu código para entrar en andersseen.dev',
  text: [
    'Tu código para entrar en el panel de andersseen.dev:',
    '',
    code,
    '',
    `Caduca en ${expiresInMinutes} minutos y solo sirve una vez.`,
    'Si no has intentado entrar, ignora este mensaje.',
  ].join('\n'),
  html:
    '<p>Tu código para entrar en el panel de andersseen.dev:</p>' +
    `<p style="font:600 28px monospace;letter-spacing:4px">${code}</p>` +
    `<p>Caduca en ${expiresInMinutes} minutos y solo sirve una vez.</p>` +
    '<p>Si no has intentado entrar, ignora este mensaje.</p>',
});
