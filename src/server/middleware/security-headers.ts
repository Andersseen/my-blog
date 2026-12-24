import { defineEventHandler, setResponseHeaders } from 'h3';

/** For what the Worker answers. `public/_headers` sets the same ones on static files. */
export default defineEventHandler(event => {
  const nonce = crypto.randomUUID();
  event.context['cspNonce'] = nonce;
  setResponseHeaders(event, {
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Permissions-Policy':
      'geolocation=(), microphone=(), camera=(), payment=(), usb=(), magnetometer=(), gyroscope=()',
    'Content-Security-Policy': [
      "default-src 'self'",
      // Only our own scripts carry the nonce. Browsers that know it ignore the last two sources.
      `script-src 'nonce-${nonce}' 'strict-dynamic' 'unsafe-inline' https:`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self'",
      `connect-src 'self' https://umami.andersseen.dev${import.meta.dev ? ' ws:' : ''}`,
      "manifest-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join('; '),
  });
});
