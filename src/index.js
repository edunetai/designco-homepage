/**
 * Fallback for missing assets: serve the branded 404 page.
 * Static assets are handled by the assets binding; anything unmatched
 * lands here and gets /404.html with a 404 status.
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const notFound = env.ASSETS.fetch(new Request(new URL('/404.html', url), request));
    return notFound;
  },
};