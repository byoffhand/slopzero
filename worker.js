/* Runs for the page itself and when no file matches. Cloudflare serves the other files directly (see wrangler.jsonc). */
const BASE = '/slopzero';

export default {
  fetch(request, env) {
    const url = new URL(request.url),
      { pathname } = url;
    /* some other page whose address starts the same way: hand it to the main site */
    if (pathname !== BASE && !pathname.startsWith(`${BASE}/`)) return fetch(request);
    if (pathname === BASE || pathname === `${BASE}/`) {
      /* browsers keep saved posters per address, so everyone gets the one without www. The slash is there for the page's relative paths */
      const home = new URL(url);
      home.hostname = url.hostname.replace(/^www\./, '');
      home.pathname = `${BASE}/`;
      return home.href === url.href ? env.ASSETS.fetch(request) : Response.redirect(home.href, 301);
    }
    return new Response('Not found', { status: 404 });
  },
};
