import { defineEventHandler, getRequestURL, sendRedirect } from 'h3';

import { redirectFor } from '../blog/redirects';

/** Runs in the Worker: Pages ignores `_redirects` for paths that a Function answers. */
export default defineEventHandler(event => {
  const { pathname, search } = getRequestURL(event);
  const target = redirectFor(pathname);
  return target ? sendRedirect(event, `${target}${search}`, 301) : undefined;
});
