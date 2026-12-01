/**
 * Contact form handler — POST /api/contact
 * Shared by the Worker entry (worker/index.ts) and the Pages Function (functions/api/contact.ts).
 *
 * 1. Validates the payload (name, phone, company, message; honeypot must be empty)
 * 2. Verifies the Cloudflare Turnstile token server-side
 * 3. Sends the enquiry by email through the Resend API
 *
 * Secrets (Pages → Settings → Variables and Secrets — never in client code):
 *   TURNSTILE_SECRET       Turnstile secret key (secret)
 *   TURNSTILE_HOSTNAMES    Comma-separated frontend hostnames the token must come from
 *                          (set in wrangler.jsonc "vars"; never include localhost in production)
 *   RESEND_API_KEY         Resend API key (https://resend.com)
 *   CONTACT_TO_EMAIL       Inbox that receives enquiries
 *   CONTACT_FROM_EMAIL     Verified sender, e.g. "GraceLink Website <website@gracelinkgroup.com>"
 *
 * (Secrets go in Cloudflare → your Worker → Settings → Variables and Secrets — never in client code.)
 */

export interface ContactEnv {
  TURNSTILE_SECRET?: string;
  /** Deprecated name, still accepted */
  TURNSTILE_SECRET_KEY?: string;
  TURNSTILE_HOSTNAMES?: string;
  RESEND_API_KEY: string;
  CONTACT_TO_EMAIL: string;
  CONTACT_FROM_EMAIL: string;
}

const COMPANIES: Record<string, string> = {
  travel: 'GraceLink Travel & Tourism',
  labayak: 'Labayak — Umrah Services',
  digital: 'GraceLink Digital',
  delivery: 'GraceLink Delivery',
  repairing: 'GraceLink Repairing',
};

const MAX_BODY_BYTES = 10_000;
const PHONE_RE = /^\+?[0-9\s()-]{7,20}$/;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max) : '');

/** The widget's `data-action` for the contact form (must match src/components/ContactForm.tsx). */
export const TURNSTILE_ACTION = 'contact';

/** Cloudflare's documented test secrets — they return a fixed hostname/action, so those checks are skipped. */
const TEST_SECRETS = new Set([
  '1x0000000000000000000000000000000AA', // always passes
  '2x0000000000000000000000000000000AA', // always fails
  '3x0000000000000000000000000000000AA', // "token already spent"
]);
const isTestSecret = (secret: string) => TEST_SECRETS.has(secret);

/**
 * Canonical Turnstile siteverify. Fails closed on any network/HTTP/parse error and
 * requires success === true, the expected action and an approved frontend hostname.
 */
async function verifyTurnstile(token: string, secret: string, hostnamesVar: string | undefined, ip: string | null): Promise<boolean> {
  const expectedHostnames = new Set(
    (hostnamesVar ?? '')
      .split(',')
      .map((h) => h.trim().toLowerCase())
      .filter(Boolean),
  );
  const testMode = isTestSecret(secret);
  if (!token || token.length > 2048 || (!testMode && expectedHostnames.size === 0)) return false;

  let result: { success?: boolean; action?: string; hostname?: string };
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip) body.set('remoteip', ip);
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return false;
    result = (await res.json()) as typeof result;
  } catch {
    return false;
  }
  if (result.success !== true) return false;
  if (testMode) return true;
  return result.action === TURNSTILE_ACTION && expectedHostnames.has(String(result.hostname ?? '').toLowerCase());
}

export async function handleContact(request: Request, env: ContactEnv): Promise<Response> {
  if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405);
  // Same-origin only (browsers always send Origin on cross-site POSTs)
  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ ok: false, error: 'forbidden' }, 403);

  if (!(request.headers.get('Content-Type') ?? '').includes('application/json')) return json({ ok: false, error: 'unsupported_media_type' }, 415);
  const length = Number(request.headers.get('Content-Length') ?? 0);
  if (length > MAX_BODY_BYTES) return json({ ok: false, error: 'too_large' }, 413);

  let raw: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return json({ ok: false, error: 'too_large' }, 413);
    raw = JSON.parse(text) as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: 'invalid_json' }, 400);
  }

  // Honeypot: pretend success so bots learn nothing
  if (clean(raw.website, 200)) return json({ ok: true });

  const name = clean(raw.name, 100);
  const phone = clean(raw.phone, 20);
  const company = clean(raw.company, 20);
  const message = clean(raw.message, 2000);
  const lang = raw.lang === 'ar' ? 'ar' : 'en';
  const token = clean(raw.token, 2048);

  if (!name || !PHONE_RE.test(phone) || !(company in COMPANIES) || !message) return json({ ok: false, error: 'invalid_fields' }, 422);
  if (!token) return json({ ok: false, error: 'captcha_required' }, 400);

  const turnstileSecret = env.TURNSTILE_SECRET || env.TURNSTILE_SECRET_KEY;
  if (!turnstileSecret) return json({ ok: false, error: 'not_configured' }, 503);

  // Bot check first — nothing below runs for an unverified request
  const human = await verifyTurnstile(token, turnstileSecret, env.TURNSTILE_HOSTNAMES, request.headers.get('CF-Connecting-IP'));
  if (!human) return json({ ok: false, error: 'captcha_failed' }, 403);

  if (!env.RESEND_API_KEY || !env.CONTACT_TO_EMAIL || !env.CONTACT_FROM_EMAIL) {
    return json({ ok: false, error: 'not_configured' }, 503);
  }

  const companyName = COMPANIES[company];
  const html = `
    <h2 style="font-family:sans-serif;color:#1B2A6B">New website enquiry — ${escapeHtml(companyName)}</h2>
    <table style="font-family:sans-serif;font-size:14px;border-collapse:collapse">
      <tr><td style="padding:4px 12px 4px 0"><b>Name</b></td><td>${escapeHtml(name)}</td></tr>
      <tr><td style="padding:4px 12px 4px 0"><b>Phone</b></td><td>${escapeHtml(phone)}</td></tr>
      <tr><td style="padding:4px 12px 4px 0"><b>Company</b></td><td>${escapeHtml(companyName)}</td></tr>
      <tr><td style="padding:4px 12px 4px 0"><b>Language</b></td><td>${lang === 'ar' ? 'Arabic' : 'English'}</td></tr>
    </table>
    <p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap;border-left:3px solid #D4A017;padding-left:12px">${escapeHtml(message)}</p>`;

  const send = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM_EMAIL,
      to: [env.CONTACT_TO_EMAIL],
      subject: `Website enquiry: ${companyName} — ${name}`.slice(0, 200),
      html,
      text: `Name: ${name}\nPhone: ${phone}\nCompany: ${companyName}\nLanguage: ${lang}\n\n${message}`,
    }),
  }).catch(() => null);

  if (!send || !send.ok) return json({ ok: false, error: 'send_failed' }, 502);
  return json({ ok: true });
}
