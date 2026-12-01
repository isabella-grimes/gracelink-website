# GraceLink Group — gracelinkgroup.com

Bilingual (English / Arabic RTL), 3D-animated portfolio site for **GraceLink Group (شركة غريس لينك المحدودة)** and its five companies. It is a static site built with Vite, React 18, TypeScript and Tailwind. The 3D scenes use Three.js through React Three Fiber and drei. Animation uses GSAP ScrollTrigger, Lenis and Framer Motion. There is one Cloudflare Pages Function for the contact form.

```bash
npm install
npm run dev        # http://localhost:5173  (Arabic: http://localhost:5173/ar/)
npm run build      # type-checks (app + build scripts + Pages Function) → dist/
npm run preview    # serve dist/ locally
```

Node 20+ is required (`.nvmrc`).

---

## Deploy to Cloudflare Pages

1. Push this folder to a GitHub repository.
2. In Cloudflare, go to **Workers & Pages → Create → Pages → Connect to Git** and pick the repo.
3. Use these build settings:

   | Setting | Value |
   |---|---|
   | Framework preset | **Vite** |
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | Environment variable | `NODE_VERSION` = `20` |

4. Add the contact form variables under **Settings → Variables and Secrets** (Production *and* Preview):

   | Name | Type | Value |
   |---|---|---|
   | `VITE_TURNSTILE_SITE_KEY` | Plain text, **build-time** | Turnstile *site* key (public) |
   | `TURNSTILE_SECRET_KEY` | Secret | Turnstile *secret* key |
   | `RESEND_API_KEY` | Secret | API key from [resend.com](https://resend.com) |
   | `CONTACT_TO_EMAIL` | Plain text | Inbox that receives enquiries |
   | `CONTACT_FROM_EMAIL` | Plain text | Verified sender, e.g. `GraceLink Website <website@gracelinkgroup.com>` |

   To create the Turnstile widget: **Cloudflare dashboard → Turnstile → Add widget**, with hostnames `gracelinkgroup.com` and `www.gracelinkgroup.com`. In Resend, verify the `gracelinkgroup.com` domain so you can send from it.
   Redeploy after adding `VITE_TURNSTILE_SITE_KEY`, because it is baked into the bundle at build time.
   Until the keys are set, the form falls back to Cloudflare's test key, and the server replies `503 not_configured`. Visitors are then offered a **"Send it on WhatsApp instead"** button, so no enquiry is lost.

5. Set up the custom domain (**your project → Custom domains**):
   - Add `gracelinkgroup.com` (the apex). If the domain's DNS is on Cloudflare, the records are created for you. Otherwise follow the CNAME instructions shown.
   - Add `www.gracelinkgroup.com` too.
   - Redirect `www` to the apex: **Rules → Redirect Rules → Create rule** (template "Redirect from WWW to root"). Request URL `https://www.gracelinkgroup.com/*` → `https://gracelinkgroup.com/${1}`, status 301, preserve query string.

### Test the contact function locally

```bash
cp .dev.vars.example .dev.vars        # fill in keys (never commit this file)
npm run build
npx wrangler pages dev dist           # http://localhost:8788 — serves dist/ + functions/ + _headers
```

### Files Cloudflare uses

- `public/_redirects`: SPA fallback (`/* /index.html 200`). The Arabic page `/ar/` is a real file generated at build time.
- `public/_headers`: security headers (CSP, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, HSTS) and caching.
  - Hashed build files live in `/assets/app/*` and are cached for a year (`immutable`).
  - Your own media in `/assets/logos|partners|payments|certificates/*` keep their file names, so they get a 1-day cache. Replacing a logo shows up within a day.
  - The CSP allows only this site, Cloudflare Turnstile and the Google Maps embed. The hash of the small inline theme script is filled in automatically at build time (`build/htmlI18n.ts`).
- `functions/api/contact.ts`: `POST /api/contact`. It validates input, checks the honeypot and Origin, verifies Turnstile server-side, and sends the email via Resend.

---

## Adding your assets

Put your files in `public/assets/` with **exactly** these names. Any missing file is shown as a clean name placeholder, never a broken image. File existence and image sizes are detected at build time, so just rebuild after adding files.

```
public/assets/
  logos/        gracelink-group.svg  gracelink-travel.svg  gracelink-digital.svg
                gracelink-delivery.svg  gracelink-repairing.svg  labayak.svg
  partners/     amanat-jeddah.svg  spl-saudi-post.svg  qiwa.svg  sadad.svg  muqeem.svg  mudad.svg
                absher.svg  jawazat.svg  public-security.svg  ministry-of-transport.svg
                saudi-electricity.svg  visa-portal.svg  snb.svg  sab.svg  alrajhi.svg  riyad-bank.svg
  payments/     tabby.svg  tamara.svg
  certificates/ iata-certificate.jpg  iata-logo.svg
```

- **Logos must have transparent backgrounds.** They are placed directly on the page, with a soft shadow only.
- Logos with dark text sit on the light sections. Labayak's gold mark is the one shown on navy.
- After adding `iata-certificate.jpg`, run `npm run optimize:images`. This writes `.webp` and `.avif` versions next to it, and the site automatically serves the best format available.

Other generated media:

- `public/assets/textures/earth-*-{2k,1k}.webp`: Earth day, night, bump and specular maps (NASA Blue Marble, public domain). The 2K set is for desktop and the 1K set for phones.
- `public/assets/globe-poster.webp` and `public/og-image.jpg`: the static globe (the LCP image shown before the 3D globe loads) and the social share card. To regenerate them after changing the globe or the branding, run `npm run build && npx vite preview --port 4173`, then `node scripts/generate-images.mjs` (needs Playwright with Chromium).

---

## Editing content

All text lives in **`src/data/`** and **`src/i18n/`**, so you never need to touch components.

| File | What's in it |
|---|---|
| `src/data/site.ts` | Phones, WhatsApp number, address, hours, IATA/CR/VAT numbers, client count, languages, social links |
| `src/data/companies.ts` | The 5 companies: names (EN/AR), pitch, services, Digital's stats & columns, gov/bank services, Tabby & Tamara badge, website links, prefilled WhatsApp messages, brand colours |
| `src/data/partners.ts` | Government / bank / payment logos in the marquee |
| `src/data/locations.ts` | Globe pins (cities, services per pin) and flight arcs |
| `src/data/timeline.ts` | Year 1 → Year 15 milestones |
| `src/data/seo.ts` | Titles and descriptions per language, JSON-LD (Organization + subOrganizations + TravelAgency) |
| `src/i18n/en.json`, `ar.json` | All interface wording (headings, buttons, form labels…) |

### Placeholders to fill in

Unfilled placeholders show on the page with a dashed outline so they're easy to spot. Search the project for `{{` to find them all.

| Placeholder | Where | Notes |
|---|---|---|
| `{{IATA_NUMBER}}` | `src/data/site.ts` → `iataNumber` | Shown in the IATA section; also added to JSON-LD once filled |
| `{{CLIENTS}}` | `site.ts` → `clients` | Digits only, e.g. `25000`. The counter animates once it's a number |
| `{{OFFICE_ADDRESS}}` | `site.ts` → `address.street` (EN + AR) **and** `address.mapQuery` | `mapQuery` drives the Google Map embed |
| `{{HOURS}}` | `site.ts` → `hours` (EN + AR) | e.g. `Sat–Thu · 9:00 AM – 10:00 PM` |
| `{{CR_NUMBER}}` | `site.ts` → `crNumber` | Footer |
| `{{VAT_NUMBER}}` | `site.ts` → `vatNumber` | Footer; added to JSON-LD once filled |
| `{{SOCIAL_LINKS}}` | `site.ts` → `social[]` | One URL per platform. Icons appear only for filled links; delete platforms you don't use |
| `{{LANGUAGES}}` | `site.ts` → `languages` | Pre-filled with Arabic · English · Urdu · Hindi; adjust if needed |
| `{{COMPANY_URL}}` | `src/data/companies.ts` → `url` (Travel, Digital, Delivery, Repairing) | The "Visit website" button appears once filled. Labayak already links to https://labayak.com |
| `{{MILESTONE_YEAR}}` | `src/data/timeline.ts` → `year` (7 milestones) | Calendar year, e.g. `2011` |
| `{{MILESTONE_TEXT}}` | `src/data/timeline.ts` → `text` (EN + AR, 7 milestones) | One sentence per milestone |

---

## How it's built

```
build/            Vite plugins: asset manifest, per-language HTML (+ /ar/ page, static first paint, CSP hashes)
functions/api/    contact.ts (Cloudflare Pages Function)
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
- Textures are 2K WebP on desktop and 1K on phones. Phones also get a lower-poly sphere, fewer stars and a lower pixel ratio, and drei's `PerformanceMonitor` lowers resolution further if frames drop.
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
- **Served with the real `_headers` (via `wrangler pages dev`):** no CSP violations. Turnstile, the Google Map and both 3D canvases load.
- **Not yet tested:** real Safari iOS and Android Chrome devices. Please check them before launch, in particular the iOS tilt permission prompt and touch rotate/pinch on the globe.
