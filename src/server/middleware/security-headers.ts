import { defineEventHandler, setResponseHeaders } from 'h3';

/** For what the Worker answers. `public/_headers` sets the same ones on static files. */
export default defineEventHandler(event => {
  setResponseHeaders(event, {
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy':
      'geolocation=(), microphone=(), camera=(), payment=(), usb=(), magnetometer=(), gyroscope=()',
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://umami.andersseen.dev",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://cdn-images-1.medium.com",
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
