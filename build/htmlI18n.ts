import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { companies } from '../src/data/companies';
import { buildJsonLd, buildTeamJsonLd, ogImage, pageSeo, type Lang } from '../src/data/seo';
import { departments } from '../src/data/team';
import { routeFromPath, type Route } from '../src/lib/page';
import { site } from '../src/data/site';
import { DESKTOP_DFRAC, POSTER_GLOBE_FRACTION } from '../src/lib/globeLayout';
import { versionedAssetUrl } from './assetManifest';
import ar from '../src/i18n/ar.json';
import en from '../src/i18n/en.json';

/**
 * 1. Injects per-language SEO <head> tags (title, description, canonical,
 *    hreflang, Open Graph, Twitter, JSON-LD) between <!--seo:start--> markers.
 * 2. At build time writes dist/ar/index.html — a real, crawlable Arabic URL
 *    with lang="ar" dir="rtl" and Arabic metadata.
 * 3. Computes SHA-256 hashes of inline <script>s and writes them into
 *    dist/_headers' Content-Security-Policy (placeholder __INLINE_SCRIPT_HASHES__).
 */

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Same lookup rule as src/lib/assets.ts: match by name in any image format. */
function resolvePublicAsset(rel: string): string | null {
  const root = path.resolve(import.meta.dirname, '..', 'public', 'assets');
  const base = rel.replace(/\.[a-z0-9]+$/i, '');
  for (const candidate of [rel, ...['svg', 'webp', 'png', 'jpg'].map((e) => `${base}.${e}`)]) {
    if (fs.existsSync(path.join(root, candidate))) return candidate;
  }
  return null;
}

function headFor(lang: Lang, page: Route): string {
  const m = pageSeo(page, lang);
  const other: Lang = lang === 'en' ? 'ar' : 'en';
  const url = site.url + m.path;
  const en = pageSeo(page, 'en').path;
  const arPath = pageSeo(page, 'ar').path;
  const data = page.page === 'home' ? buildJsonLd(lang, resolvePublicAsset) : buildTeamJsonLd(lang, resolvePublicAsset, page);
  const jsonLd = JSON.stringify(data).replace(/</g, '\\u003c');
  return [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta name="geo.region" content="SA-02" />`,
    `<meta name="geo.placename" content="${lang === 'ar' ? 'جدة' : 'Jeddah'}" />`,
    ...(site.searchVerification.google ? [`<meta name="google-site-verification" content="${esc(site.searchVerification.google)}" />`] : []),
    ...(site.searchVerification.bing ? [`<meta name="msvalidate.01" content="${esc(site.searchVerification.bing)}" />`] : []),
    ...(site.searchVerification.yandex ? [`<meta name="yandex-verification" content="${esc(site.searchVerification.yandex)}" />`] : []),
    `<link rel="alternate" hreflang="en" href="${site.url}${en}" />`,
    `<link rel="alternate" hreflang="ar" href="${site.url}${arPath}" />`,
    `<link rel="alternate" hreflang="x-default" href="${site.url}${en}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(site.name[lang])}" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${ogImage}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(site.tagline[lang])}" />`,
    `<meta property="og:locale" content="${m.locale}" />`,
    `<meta property="og:locale:alternate" content="${pageSeo(page, other).locale}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${ogImage}" />`,
    `<script type="application/ld+json">${jsonLd}</script>`,
    // Expert page: the first portrait frame is the largest image on screen
    ...(page.page === 'member'
      ? (() => {
          const m = departments.flatMap((d) => d.members).find((x) => x.id === page.memberId);
          return m ? [`<link rel="preload" as="image" href="${versionedAssetUrl(`${m.photoDir}/f00.webp`)}" type="image/webp" fetchpriority="high" />`] : [];
        })()
      : []),
  ].join('\n    ');
}

/** Plain-HTML fallback for crawlers / no-JS visitors. */
function noscriptFor(lang: Lang, page: Route = { page: 'home' }): string {
  const l = (v: { en: string; ar: string }) => esc(v[lang]);
  if (page.page !== 'home') {
    const people = departments
      .flatMap((d) => d.members.map((m) => ({ d, m })))
      .filter(({ m }) => page.page === 'team' || m.id === page.memberId)
      .map(
        ({ d, m }) =>
          `<h2>${l(m.name)}</h2><p><strong>${l(m.role)}</strong> — ${l(d.name)}</p>${m.bio.map((p) => `<p>${l(p)}</p>`).join('')}` +
          `<p><a href="mailto:${m.email}">${m.email}</a> · <a href="tel:${m.tel}">${m.phoneDisplay}</a> · <a href="https://wa.me/${m.whatsapp}">WhatsApp</a></p>`,
      )
      .join('');
    return `<noscript><div style="max-width:720px;margin:40px auto;padding:0 20px;font-family:system-ui,sans-serif;line-height:1.6"><h1>${esc(pageSeo(page, lang).title)}</h1>${people}<p><a href="${pageSeo('home', lang).path}">${l(site.name)}</a></p></div></noscript>`;
  }
  const items = companies.map((c) => `<li><strong>${l(c.name)}</strong> — ${l(c.pitch)}</li>`).join('');
  const phones = site.offices
    .map(
      (o) =>
        `<strong>${l(o.name)}</strong><br />` +
        o.lines.map((p) => `${l(p.label)}: <a href="tel:${p.tel}">${p.display}</a> · <a href="https://wa.me/${p.whatsapp}">WhatsApp</a>`).join('<br />'),
    )
    .join('<br /><br />');
  const t = lang === 'ar' ? ar : en;
  const travel = companies.find((c) => c.id === 'travel')!;
  const services = travel.services.map((s) => l(s.label)).join(' · ');
  return `<noscript><div style="max-width:720px;margin:40px auto;padding:0 20px;font-family:system-ui,sans-serif;line-height:1.6"><h1>${l(site.name)}</h1><p>${l(site.tagline)}</p><p>${esc(t.about.p1)}</p><p>${esc(t.about.p2)}</p><h2>${l(travel.name)}</h2><p>${l(travel.pitch)}</p><p>${services}</p><ul>${items}</ul><p>${phones}</p><p>${l(site.address.streetAddress)}, ${lang === 'ar' ? 'جدة' : 'Jeddah'} ${site.address.postalCode}</p></div></noscript>`;
}

/**
 * Static first paint (replaced when React mounts): space background, the globe
 * poster (LCP) at exactly the position the app uses (see src/lib/globeLayout.ts)
 * and, on the first visit of a session, a CSS-only version of the preloader.
 */
/** Logo loading animation — same markup as src/components/Preloader.tsx (styles in src/styles/index.css). */
function loaderMarkup(): string {
  const L = (name: string) => versionedAssetUrl(`logos/loader/${name}.webp`);
  return `<div class="gl-loader"><div class="gl-loader__emblem"><span class="gl-loader__halo"></span><img class="gl-l-ring" src="${L('ring')}" alt=""><img class="gl-l-g" src="${L('g')}" alt=""><img class="gl-l-city" src="${L('city')}" alt=""><img class="gl-l-globe" src="${L('globe')}" alt=""><span class="gl-loader__shine"></span></div><img class="gl-l-word" src="${L('word')}" alt="" width="520" height="165"><div class="gl-loader__bar gl-loader__bar--auto"><span></span></div></div>`;
}

function shellFor(lang: Lang): string {
  const t = lang === 'ar' ? ar : en;
  const rtl = lang === 'ar';
  return `<style>
.gl-shell{position:absolute;top:0;left:0;right:0;z-index:1;height:100vh;height:100svh;transition:opacity .4s;overflow:hidden;color:#fff;background:radial-gradient(1200px 700px at 75% 40%,rgba(30,91,216,.28),transparent 60%),radial-gradient(900px 600px at 10% 90%,rgba(212,160,23,.1),transparent 60%),linear-gradient(180deg,#060b22,#0b1438)}
.gl-shell>img{position:absolute;max-width:none;width:calc(min(102vw,52svh)/${POSTER_GLOBE_FRACTION});height:auto;left:50%;top:34svh;transform:translate(-50%,-50%)}
@media (min-width:640px){.gl-shell>img{top:36svh}}
@media (min-width:900px) and (min-aspect-ratio:21/20){.gl-shell>img{width:${(DESKTOP_DFRAC / POSTER_GLOBE_FRACTION) * 100}svh;left:${rtl ? 30 : 70}%;top:52svh}}
.gl-shell .gl-t{position:absolute;inset-inline:0;bottom:96px;padding:0 20px;max-width:1320px;margin:0 auto}
@media (min-width:768px){.gl-shell .gl-t{bottom:auto;top:50%;transform:translateY(-50%);padding:0 32px}}
.gl-shell h1{font:800 clamp(2.6rem,7vw,5.5rem)/1.05 ${rtl ? 'Tajawal' : "'Montserrat Variable'"},system-ui,sans-serif;margin:16px 0 0;max-width:42rem}
.gl-shell p{font:400 1.15rem/1.6 ${rtl ? 'Tajawal' : "'Inter Variable'"},system-ui,sans-serif;color:rgba(255,255,255,.8);max-width:36rem;margin:20px 0 0}
.gl-pre-o{display:none}
.gl-pre .gl-pre-o{display:grid;place-items:center;position:fixed;inset:0;z-index:100;background:rgba(6,11,34,.84)}
</style>
<div class="gl-shell" aria-hidden="true">
<img src="${versionedAssetUrl('globe-poster.webp')}" alt="" width="1024" height="1024" fetchpriority="high" decoding="async">
<div class="gl-t"><h1>${esc(t.hero.title)}</h1><p>${esc(t.hero.subtitle)}</p></div>
</div>
<div class="gl-pre-o" aria-hidden="true">${loaderMarkup()}</div>`;
}

function localize(html: string, lang: Lang, page: Route = { page: 'home' }): string {
  const m = pageSeo(page, lang);
  return html
    .replace(/<html[^>]*>/, `<html lang="${m.lang}" dir="${m.dir}">`)
    .replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, `<!--seo:start-->\n    ${headFor(lang, page)}\n    <!--seo:end-->`)
    .replace(/<!--noscript:start-->[\s\S]*?<!--noscript:end-->/, `<!--noscript:start-->${noscriptFor(lang, page)}<!--noscript:end-->`)
    .replace(/<div id="gl-shell">[\s\S]*?<!--shell:end--><\/div>|<div id="gl-shell"><\/div>/, `<div id="gl-shell">${shellFor(lang)}<!--shell:end--></div>`);
}

function inlineScriptHashes(html: string): string[] {
  const re = /<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/gi;
  const hashes: string[] = [];
  for (const match of html.matchAll(re)) {
    const body = match[1];
    if (!body.trim()) continue;
    hashes.push(`'sha256-${crypto.createHash('sha256').update(body, 'utf8').digest('base64')}'`);
  }
  return hashes;
}

export function htmlI18n(): Plugin {
  let outDir = 'dist';
  return {
    name: 'gracelink:html-i18n',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    // Dev server: /ar/team/ is the Arabic team page (in the build it is a real file)
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url && /^(\/ar)?\/team(\/[a-z0-9-]+)?\/?(index\.html)?(\?.*)?$/.test(req.url) && !/^\/team\/(index\.html)?(\?.*)?$/.test(req.url)) {
          (req as { originalUrl?: string }).originalUrl = req.url;
          req.url = '/team/index.html';
        }
        next();
      });
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const lang: Lang = ctx.originalUrl?.startsWith('/ar') ? 'ar' : 'en';
        const page: Route = ctx.path.startsWith('/team/') ? routeFromPath(ctx.originalUrl ?? '/team/') : { page: 'home' };
        return localize(html, lang, page).replace(/\/assets\/globe-poster\.webp(?!\?v=)/g, versionedAssetUrl('globe-poster.webp'));
      },
    },
    closeBundle() {
      const enFile = path.join(outDir, 'index.html');
      if (!fs.existsSync(enFile)) return;
      const pages: string[] = [];
      // English page → its Arabic twin under /ar/
      const routes: [Route, string, string][] = [
        [{ page: 'home' }, '', ''],
        [{ page: 'team' }, 'team', 'team'],
        // Every expert gets a real page built from the team page's HTML
        ...departments.flatMap((d) => d.members.map((m): [Route, string, string] => [{ page: 'member', memberId: m.id }, 'team', `team/${m.id}`])),
      ];
      for (const [route, src, rel] of routes) {
        const file = path.join(outDir, src, 'index.html');
        if (!fs.existsSync(file)) continue;
        const built = fs.readFileSync(file, 'utf8');
        for (const lang of ['en', 'ar'] as const) {
          if (lang === 'en' && route.page !== 'member') {
            pages.push(built);
            continue;
          }
          const html = localize(built, lang, route);
          const dir = path.join(outDir, lang === 'ar' ? 'ar' : '', rel);
          fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(path.join(dir, 'index.html'), html);
          pages.push(html);
        }
      }

      const headersFile = path.join(outDir, '_headers');
      if (fs.existsSync(headersFile)) {
        const hashes = [...new Set(pages.flatMap(inlineScriptHashes))].join(' ');
        const headers = fs.readFileSync(headersFile, 'utf8').replace(/__INLINE_SCRIPT_HASHES__/g, hashes);
        fs.writeFileSync(headersFile, headers);
      }
    },
  };
}
