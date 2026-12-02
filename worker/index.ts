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
      // One structured line per submission for Workers Logs — outcome only, never form data or secrets
      const outcome = (await res
        .clone()
        .json()
        .catch(() => ({}))) as { ok?: boolean; error?: string };
      console.log(JSON.stringify({ event: 'contact_form', status: res.status, ok: outcome.ok === true, error: outcome.error ?? null, country: request.cf?.country ?? null }));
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
