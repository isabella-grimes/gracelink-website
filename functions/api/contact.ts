/**
 * Cloudflare Pages Function — POST /api/contact
 * Only used if the site is deployed with Cloudflare *Pages*. With Cloudflare
 * Workers (wrangler.jsonc) the same handler runs from worker/index.ts.
 */
import { handleContact, type ContactEnv } from '../../worker/contact';

export const onRequest: PagesFunction<ContactEnv> = ({ request, env }) => handleContact(request, env);
