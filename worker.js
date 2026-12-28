/* Runs only when no file matches. The files themselves are served by Cloudflare (see wrangler.jsonc). */
const BASE = '/slopzero';

export default {
  fetch(request) {
    const url = new URL(request.url);
    /* the page finds its files by relative paths, which need the slash at the end */
    if (url.pathname === BASE) {
      url.pathname = `${BASE}/`;
      return Response.redirect(url.href, 301);
    }
    if (url.pathname.startsWith(`${BASE}/`)) return new Response('Not found', { status: 404 });
    /* some other page whose address starts the same way: hand it to the main site */
    return fetch(request);
  },
};
