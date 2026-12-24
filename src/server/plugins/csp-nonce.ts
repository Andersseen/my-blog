import type { H3Event } from 'h3';

interface NitroApp {
  hooks: {
    hook(
      name: 'beforeResponse',
      run: (event: H3Event, response: { body?: unknown }) => void,
    ): unknown;
  };
}

/** Random text of this build, which the page template carries wherever a nonce goes. */
declare const __CSP_PLACEHOLDER__: string;

/** Gives our own scripts the nonce that `security-headers.ts` announces for this response. */
export default (nitro: NitroApp): void => {
  nitro.hooks.hook('beforeResponse', (event, response) => {
    const nonce: unknown = event.context['cspNonce'];
    if (typeof response.body !== 'string' || typeof nonce !== 'string') return;
    if (!response.body.includes(__CSP_PLACEHOLDER__)) return;
    response.body = response.body.replaceAll(__CSP_PLACEHOLDER__, nonce);
  });
};
