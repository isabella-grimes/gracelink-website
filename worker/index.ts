/**
 * Cloudflare Worker entry (Workers + static assets).
 *
 * Static files in dist/ are served by Cloudflare directly (see wrangler.jsonc:
 * `not_found_handling: "single-page-application"`, `_headers` applies to them).
 * Only /api/* reaches this code (`run_worker_first`).
 */
import { handleContact, type ContactEnv } from './contact';

interface Env extends ContactEnv {
  ASSETS: Fetcher;
}

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') {
      const res = await handleContact(request, env);
      res.headers.set('X-Content-Type-Options', 'nosniff');
      return res;
    }
    if (url.pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ ok: false, error: 'not_found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
