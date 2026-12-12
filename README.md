# GraceLink Group — gracelinkgroup.com

Bilingual (English / Arabic RTL), 3D-animated portfolio site for **GraceLink Group (شركة غريس لينك المحدودة)** and its five companies. It is a static site built with Vite, React 18, TypeScript and Tailwind. The 3D scenes use Three.js through React Three Fiber and drei. Animation uses GSAP ScrollTrigger, Lenis and Framer Motion. It deploys to **Cloudflare Workers** (static assets plus a tiny Worker for the contact form).

```bash
npm install
npm run dev        # http://localhost:5173  (Arabic: http://localhost:5173/ar/)
npm run build      # type-checks (app + build scripts + Worker) → dist/
npm run preview    # serve dist/ locally (Vite)
npm run cf:dev     # build + run exactly as on Cloudflare (Worker, _headers, /api/contact) on :8787
npm run deploy     # build + deploy with Wrangler (needs `wrangler login` or CLOUDFLARE_API_TOKEN)
```

Node 22+ is required (`.nvmrc`).

---

## Deploy to Cloudflare (Workers Builds)

The repo includes `wrangler.jsonc`, so Cloudflare deploys it without guessing:

- `dist/` is served as static assets.
- `/api/contact` runs the Worker in `worker/index.ts`.
- Unknown paths fall back to `index.html` (single-page app).

1. In Cloudflare, go to **Workers & Pages → Create → Import a repository** and pick `isabella-grimes/gracelink-website`.
2. Use these build settings:

   | Setting | Value |
   |---|---|
   | Build command | `npm run build` |
   | Deploy command | `npx wrangler deploy` |
   | Build variable | `NODE_VERSION` = `22` (also picked up from `.nvmrc`) |

   Every push to `main` deploys automatically.

3. Add the contact form settings in **your Worker → Settings → Variables and Secrets**. These are read by `/api/contact` at runtime:

   | Name | Type | Value |
   |---|---|---|
   | `TURNSTILE_SECRET` | **Secret** | Turnstile *secret* key for site key `0x4AAAAAAGbRLM1Xp0a45arO` |
   | `RESEND_API_KEY` | **Secret** | API key from [resend.com](https://resend.com) |
   | `CONTACT_TO_EMAIL` | Text | Inbox that receives enquiries |
   | `CONTACT_FROM_EMAIL` | Text | Verified sender, e.g. `GraceLink Website <website@gracelinkgroup.com>` |

   Already in the code, so there's nothing to set for them:
   - **Turnstile site key:** the widget uses `0x4AAAAAAGbRLM1Xp0a45arO`, set in `src/components/Turnstile.tsx`. Production builds use it automatically; `npm run dev` and `npm run cf:dev` use Cloudflare's always-pass test key.
   - **Hostname allowlist:** `TURNSTILE_HOSTNAMES` in `wrangler.jsonc` is `gracelinkgroup.com,www.gracelinkgroup.com`. Tokens issued anywhere else are rejected. If you also test on your `*.workers.dev` address, add that hostname there (and to the widget's hostnames in the Turnstile dashboard). Never add `localhost` to production.

   How `/api/contact` checks a submission:
   - It runs Cloudflare's siteverify before anything else.
   - It requires `success`, the action `contact` and an allowed hostname.
   - It rejects on any network or API error ("fails closed"). Each token works once.
   - If `TURNSTILE_SECRET` is missing, it replies `503 not_configured` and the form offers **"Send it on WhatsApp instead"**.
   - **Resend:** verify the `gracelinkgroup.com` domain so you can send from it. If the email settings are missing, a verified enquiry also gets the WhatsApp fallback.

4. Set up the custom domain (**your Worker → Settings → Domains & Routes → Add → Custom domain**):
   - Add `gracelinkgroup.com` and `www.gracelinkgroup.com`. Cloudflare creates the DNS records.
   - Any existing A/CNAME record for those names must be removed first. Today they point to `104.248.218.59`. Leave `erp.*` and the Titan MX/SPF records alone.
   - Redirect `www` to the apex: **Rules → Redirect Rules → Create rule** (template "Redirect from WWW to root").
   - The Turnstile widget's hostnames must include `gracelinkgroup.com` and `www.gracelinkgroup.com`.

### Test locally exactly as on Cloudflare

```bash
cp .dev.vars.example .dev.vars        # fill in keys (never commit this file)
npm run cf:dev                        # http://localhost:8787 — Worker + assets + _headers
```

The project still works on Cloudflare **Pages** too: `functions/api/contact.ts` wraps the same handler. Choose one of the two.

### Files Cloudflare uses

- `wrangler.jsonc`: Worker name, assets directory, single-page-app fallback, and `run_worker_first: ["/api/*"]`.
  It also enables Workers observability: logs (persisted, invocation logs), traces and issues, all at 100% sampling. View them under your Worker → **Observability**. Each contact-form submission writes one line, `{"event":"contact_form","status":…,"error":…}`, which records the outcome only, never the visitor's details. The Arabic page `/ar/` is a real file generated at build time.
- `public/_redirects`: your own redirects (no catch-all needed; the SPA fallback is configured in `wrangler.jsonc`).
- `public/_headers`: security headers (CSP, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, HSTS) and caching.
  - Hashed build files live in `/assets/app/*` and are cached for a year (`immutable`).
  - Your own media in `/assets/logos|partners|payments|certificates/*` keep their file names, so they get a 1-day cache. Replacing a logo shows up within a day.
  - The CSP allows only this site, Cloudflare Turnstile and the Google Maps embed. The hash of the small inline theme script is filled in automatically at build time (`build/htmlI18n.ts`).
- `worker/index.ts` + `worker/contact.ts`: `POST /api/contact`. It validates input, checks the honeypot and Origin, verifies Turnstile server-side, and sends the email via Resend.

---

## Assets

Files live in `public/assets/`. **Any image format works under the expected name**: `logos/labayak.svg`, `.webp` or `.png` are all picked up. A `-light` version (e.g. `gracelink-travel-light.webp`) is used automatically on dark backgrounds: the header, the footer, and every section when the visitor switches to dark mode. A missing file shows a clean name placeholder, never a broken image. Rebuild after adding files.

**Already in place:**
- **GraceLink Group:** `logos/gracelink-group(-light).webp`, plus `logos/gracelink-group-mark(-light).webp` (the emblem used in the header, favicons and the share image).
- **GraceLink Travel & Tourism:** `logos/gracelink-travel(-light).webp`. The checkerboard baked into the supplied JPG was removed to give true transparency.
- **IATA logo:** `certificates/iata-logo.webp`.
- **All 18 service logos** in `partners/` and `payments/`.

**Company logos** (in `logos/`): Labayak comes from labayak.com, and Digital, Delivery ("Logistics Services") and Repairing ("Repair & Maintenance") come from gracelinkdigital.com and glgoc.com. Those sites only had white-text versions, so the navy-text versions for light backgrounds were made from them; the originals are the `-light` files.

- **IATA certificates:** `certificates/iata-travel-certificate.*` (Accredited Travel Agent, IATA code 27301811, GoStandard → GraceLink Travel & Tourism) and `certificates/iata-cargo-certificate.*` (Accredited Cargo Agent, IATA code 71237832 → GraceLink Logistics), both valid 2026. Each year, replace the JPGs, run `npm run optimize:images`, and update `validity` in `src/data/site.ts` → `iata`.

Logos must have real transparency. A PNG or SVG with nothing behind it is ideal. If you only have a JPG with a fake checkerboard, clean it with `python3 scripts/remove-checkerboard.py in.jpg out.png` (add `--mode multi` for multi-colour logos).

### Where the service logos came from

| Logo | Source |
|---|---|
| IATA, Al Rajhi, Riyad Bank, SAB, Tabby, Tamara, SPL, Ministry of Transport, Saudi Electricity (SEC), Muqeem, KSA Visa | Each organisation's own website |
| SADAD | Saudi Central Bank (sama.gov.sa) |
| SNB | companieslogo.com |
| Absher, Qiwa, Mudad, Jawazat, Public Security | iconape.com |
| Amanat Jeddah | vectorseek.com (checkerboard removed) |
| Footer: Visa, Mastercard, Apple Pay, Google Pay | Simple Icons (white, `public/assets/footer/`) |
| Footer: mada, Sabre, Amadeus | Wikimedia Commons (recoloured white) |
| Footer: Travelport | travelport.com official SVG (recoloured white) |
| Footer: TravelSky | travelsky.cn logo, traced to vector and recoloured white |
| Airline logos (1,087 airlines) | github.com/spydogenesis/airlines-logo, rebuilt by `scripts/build-airlines.mjs` |

These are trademarks of their owners. They are shown to identify services handled for customers, with the on-page disclaimer. Some government bodies have their own logo-use rules, so confirm you're comfortable with that use before launch, and swap in official files if any agency provides them.

### Airline Partners section

- `public/assets/airlines/<IATA>.webp`: trimmed, full-resolution WebP logos (about 4 KB each). They are **not** in the main asset manifest; the section reads `src/data/airlines/featured.json` (the marquee list, bundled) and `src/data/airlines/all.json` (the full directory, loaded only when "Browse all airlines" opens).
- 158 airlines have no logo in the source collection (only a generic grey tail); the directory shows them as name + IATA code tiles.
- To change the marquee order or fix a name, edit `FEATURED` / `NAME_FIX` in `scripts/build-airlines.mjs`, then:
  `git clone --depth 1 https://github.com/spydogenesis/airlines-logo.git /tmp/airlines-logo && node scripts/build-airlines.mjs /tmp/airlines-logo`

Other generated media:

- `public/assets/textures/earth-*-{2k,1k}.webp`: Earth day, night, bump, specular and cloud maps (NASA Blue Marble, Black Marble city lights and fair-weather clouds, public domain). Phones start on the 1K set and desktops on 2K; once the globe is showing and the browser is idle, phones swap to 2K and desktops to the `-4k` set (skipped with Data Saver or on 2G).
- `public/assets/globe-poster.webp` and `public/og-image.jpg`: the static globe (the LCP image shown before the 3D globe loads) and the social share card, which uses the group logo. To regenerate them after changing the globe or the branding, run `npm run build && npx vite preview --port 4173`, then `node scripts/generate-images.mjs` (needs Playwright with Chromium).

---

## Editing content

All text lives in **`src/data/`** and **`src/i18n/`**, so you never need to touch components.

| File | What's in it |
|---|---|
| `src/data/site.ts` | Offices and their phone lines (Jeddah Head Office: ticketing + GraceLink Digital lines; UK Branch), WhatsApp default, address & Google Maps link, hours, IATA/CR/VAT numbers, client count, languages, social links |
| `src/data/offices.ts` | Offices worldwide: country, brand, office count, and which phone lines show on each card |
| `src/data/companies.ts` | The 5 companies: names (EN/AR), pitch, services, Digital's stats & columns, gov/bank services, Tabby & Tamara badge, website links, prefilled WhatsApp messages, brand colours |
| `src/data/partners.ts` | Government / bank / payment logos in the marquee |
| `src/data/locations.ts` | Globe pins (cities, services per pin) and flight arcs |
| `src/data/timeline.ts` | Year 1 → Year 15 milestones (founded 2010). Add a `year` to a milestone and it appears on its card |
| `src/data/team.ts` | Our Team page (`/team/`, `/ar/team/`): departments and each person's role, stats, bio, expertise, email / phone / WhatsApp, photo frames and contact card |
| `src/data/seo.ts` | Titles and descriptions per language, JSON-LD (Organization + subOrganizations + TravelAgency) |
| `src/i18n/en.json`, `ar.json` | All interface wording (headings, buttons, form labels…) |

### Our Team page

`/team/` (Arabic: `/ar/team/`) lists the departments; each expert has their own page at `/team/<id>/` (e.g. `/team/muhammad-aakash/`) with the scroll-animated portfolio. These pages are lightweight — they do not load the 3D globe. Links to `/team/`: the gold **Our Team** button in the header (and mobile menu), **Meet our team** in the About section, and the footer.

**Adding a person:** put them in a department's `members` in `src/data/team.ts` — the build creates their page (English and Arabic) automatically; add both URLs to `public/sitemap.xml`. Their photos go in `public/assets/team/<id>/`:
- `f00.webp … fNN.webp` — portrait frames (420×478) played as you scroll, from looking away (`f00`) to looking at the camera (`restFrame`), followed by blink frames (`blink`). A short phone video of the person turning to the camera and blinking works well: export frames and crop them to the same size.
- `portrait.jpg` — used by search engines (schema.org Person).
- `<id>.vcf` — the "Save contact" card.

A department with no members shows "Profiles coming soon" in the list.

### Placeholders to fill in

Unfilled placeholders show on the page with a dashed outline so they're easy to spot. Search the project for `{{` to find them all.

| Placeholder | Where | Notes |
|---|---|---|
| `{{SOCIAL_LINKS}}` | `site.ts` → `social[]` | Instagram is set (instagram.com/gracelinktravel). Add X, Facebook, TikTok, Snapchat, LinkedIn URLs if you have them; icons appear only for filled links |
| `{{LANGUAGES}}` | `site.ts` → `languages` | Pre-filled with Arabic · English · Urdu · Hindi; adjust if needed |
| `{{COMPANY_URL}}` | `src/data/companies.ts` → `url` (Travel, Delivery, Repairing) | The "Visit website" button appears once filled. Labayak links to https://labayak.com and Digital to https://gracelinkdigital.com |

---

## Search engines (SEO)

Built in: keyword titles and descriptions per page and language, `hreflang`, canonical URLs, `sitemap.xml`, `robots.txt`, `llms.txt` (for AI search), Jeddah geo tags, and schema.org data — Organization (with every spelling of the name in `site.alternateNames`), WebSite (site name "GraceLink"), TravelAgency with address, hours, map, services and IATA code, and Person / breadcrumb data on the team pages.

What only you can do (each takes minutes and matters more than anything in the code):
1. **Google Search Console** (search.google.com/search-console): add the *Domain* `gracelinkgroup.com`, verify with the DNS TXT record it gives you (DNS is on Cloudflare), then submit `https://gracelinkgroup.com/sitemap.xml`. Or paste the HTML-tag code into `site.searchVerification.google`.
2. **Bing Webmaster Tools** (bing.com/webmasters): import from Search Console in one click — this also covers DuckDuckGo, Yahoo and ChatGPT search.
3. **Google Business Profile**: category *Travel agency*, website `https://gracelinkgroup.com`, same address/phone/hours as the site, photos, and ask happy customers for reviews. This is what ranks for "travel agency Jeddah" / "travel agency near me".
4. **Cloudflare → Caching → Configuration → Crawler Hints: On** — tells Bing and Yandex the moment a page changes.
5. Link to `https://gracelinkgroup.com` from Instagram, Facebook, glgoc.com and gracelinkdigital.com.



```
build/            Vite plugins: asset manifest, per-language HTML (+ /ar/ page, static first paint, CSP hashes)
worker/           Cloudflare Worker: index.ts (entry), contact.ts (contact form API)
functions/api/    contact.ts (same handler, only used if deployed on Cloudflare Pages)
public/           _headers, _redirects, robots.txt, sitemap.xml, icons, assets/
scripts/          generate-images.mjs (poster + OG), optimize-images.mjs
src/
  components/     Header, Footer, Preloader, LanguageToggle, ThemeToggle, WhatsAppFab, LogoMarquee,
                  Counter, Timeline, CertificateFrame, Lightbox, CompanyDetails, ContactForm, Turnstile,
                  SplitText, Magnetic, CustomCursor, TiltCard, Logo, Icon …
  three/          GlobeCanvas, Globe, Atmosphere, Pins, FlightArcs, Stars, FloatingLogo, CompanyStage
  sections/       Hero, About, Companies, IATA, Partners, WhyUs, Contact (+ BelowFold chunk)
  data/           all editable content
  i18n/           en.json, ar.json, language switching
  lib/            smooth scroll, GSAP, theme, storage, media queries, motion/gyro, shared 3D state
```

**Languages.** `/` is English and `/ar/` is Arabic (`dir="rtl"`). Each URL has its own title, description, canonical, `hreflang`, Open Graph tags and JSON-LD in the HTML. The toggle switches instantly without a reload and remembers the choice in `localStorage` (wrapped in try/catch). Arabic headings animate word by word, because splitting Arabic letters would break their joined shapes.

**Performance:**
- The first paint is plain HTML/CSS: a static globe image (the LCP element), the headline, and a CSS version of the preloader.
- Three.js (≈180 KB gzipped) is a separate chunk.
  - **Desktop:** it loads when the browser is idle.
  - **Phones and touch devices:** it loads on the first touch, scroll or key press. The static poster is a pixel-identical render, so the live globe simply fades in.
- Textures start at 2K WebP on desktop and 1K on phones, then sharpen to 4K / 2K in the background after the globe appears. Phones also get a lower-poly sphere, fewer stars and a lower pixel ratio, and drei's `PerformanceMonitor` lowers resolution further if frames drop.
- There is no post-processing pipeline: the glow is done in shaders, so there is nothing heavy to switch off on mobile.
- Rendering pauses when a 3D scene is off-screen or the tab is hidden.
- Below-the-fold sections load as their own chunk.

**Reduced motion** (`prefers-reduced-motion`) turns off smooth scrolling, the preloader, auto-rotation, flight arcs, parallax and tilt, the marquee, pinned/horizontal scroll and split-text reveals. Every piece of content stays fully usable.

**Companies showcase.** On desktop (≥1024 × 640) it is a pinned scroll section driving one shared WebGL stage, with a floating logo and an animated accent per company. On phones, tablets and with reduced motion, it becomes stacked cards whose logos tilt with the cursor or gyroscope. iPhones show an "Enable tilt motion" button, because iOS requires permission. There is also a Grid view with detail modals.

### Test results (headless Chromium, software WebGL)

- **Lighthouse (mobile preset):**

  | Page | Performance | Accessibility | Best Practices | SEO |
  |---|---|---|---|---|
  | `/` | 90 | 100 | 100 | 100 |
  | `/ar/` | 91 | 100 | 100 | 100 |

- **Widths 375 / 768 / 1440 px, EN and AR:** no horizontal overflow and no console errors. Language toggle, back/forward, pin tooltips, grid modal, certificate lightbox (zoom), dark mode persistence and reduced motion all checked.
- **Served exactly as on Cloudflare (via `wrangler dev`):** no CSP violations. Turnstile, the Google Map and both 3D canvases load.
- **Not yet tested:** real Safari iOS and Android Chrome devices. Please check them before launch, in particular the iOS tilt permission prompt and touch rotate/pinch on the globe.
