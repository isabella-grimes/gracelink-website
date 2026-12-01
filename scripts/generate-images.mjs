/**
 * Regenerates the hero LCP poster (public/assets/globe-poster.webp) and the
 * social share image (public/og-image.jpg) by rendering the real 3D globe.
 *
 *   npm run build && npx vite preview --port 4173 &   # in one terminal
 *   node scripts/generate-images.mjs                  # needs Playwright + Chromium
 */
import { createRequire } from 'node:module';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

// Playwright is resolved via require() so a globally installed copy (NODE_PATH) also works.
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.PREVIEW_URL ?? 'http://localhost:4173';
const root = path.resolve(import.meta.dirname, '..');
const out = (p) => path.join(root, 'public', p);

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  // 1. Poster: square, transparent background, globe = 80% of the frame
  const page = await browser.newPage({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 1 });
  await page.goto(`${BASE}/?poster=1`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => !!document.querySelector('canvas'), null, { timeout: 30000 });
  await page.waitForTimeout(2500);
  const png = await page.screenshot({ omitBackground: true, type: 'png' });
  await sharp(png).webp({ quality: 66, alphaQuality: 60, effort: 6 }).toFile(out('assets/globe-poster.webp'));
  console.log('✓ public/assets/globe-poster.webp');

  // 2. Open Graph image (1200×630)
  const posterData = fs.readFileSync(out('assets/globe-poster.webp')).toString('base64');
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const montserrat = fs.readFileSync(path.join(root, 'node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2')).toString('base64');
  const groupLight = path.join(root, 'public/assets/logos/gracelink-group-light.webp');
  const logoTag = fs.existsSync(groupLight) ? `<img class="logo" src="data:image/webp;base64,${fs.readFileSync(groupLight).toString('base64')}">` : '';
  const tajawal = fs.readFileSync(path.join(root, 'node_modules/@fontsource/tajawal/files/tajawal-arabic-700-normal.woff2')).toString('base64');
  await og.setContent(`<!doctype html><html><head><style>
    @font-face{font-family:M;src:url(data:font/woff2;base64,${montserrat}) format('woff2');font-weight:100 900}
    @font-face{font-family:T;src:url(data:font/woff2;base64,${tajawal}) format('woff2');font-weight:700}
    *{margin:0;box-sizing:border-box}
    body{width:1200px;height:630px;overflow:hidden;font-family:M,sans-serif;color:#fff;
      background:radial-gradient(700px 500px at 80% 50%,rgba(30,91,216,.45),transparent 60%),radial-gradient(600px 400px at 0% 100%,rgba(212,160,23,.18),transparent 60%),linear-gradient(180deg,#060b22,#0b1438)}
    .globe{position:absolute;right:-120px;top:50%;width:760px;height:760px;transform:translateY(-50%)}
    .txt{position:absolute;left:72px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;width:620px}
    .eb{color:#D4A017;font-weight:700;letter-spacing:.28em;font-size:18px;text-transform:uppercase}
    h1{font-size:84px;font-weight:800;line-height:1;margin-top:18px;letter-spacing:-.02em}
    .tag{font-size:30px;font-weight:600;margin-top:22px;color:#dfe6ff}
    .ar{font-family:T,sans-serif;font-size:28px;margin-top:10px;color:#E9C46A;direction:rtl;text-align:left}
    .bar{margin-top:30px;width:120px;height:4px;border-radius:4px;background:linear-gradient(90deg,#1E5BD8,#D4A017)}
    .svc{margin-top:22px;font-size:18px;color:rgba(255,255,255,.7)}
    .logo{height:250px;width:auto;margin-bottom:6px;align-self:flex-start}
    .haslogo h1,.haslogo .ar,.haslogo .eb{display:none}
  </style></head><body>
    <img class="globe" src="data:image/webp;base64,${posterData}">
    <div class="txt${logoTag ? ' haslogo' : ''}">${logoTag}<div class="eb">Jeddah · Since 2010</div><h1>GraceLink<br>Group</h1>
    <div class="tag">The Name You Can Trust</div><div class="ar">غريس لينك — الاسم الذي تثق به</div><div class="bar"></div>
    <div class="svc">Travel · Umrah · Digital · Logistics · Maintenance</div></div></body></html>`);
  await og.waitForTimeout(300);
  const ogPng = await og.screenshot({ type: 'png' });
  await sharp(ogPng).jpeg({ quality: 86, mozjpeg: true }).toFile(out('og-image.jpg'));
  console.log('✓ public/og-image.jpg');
} finally {
  await browser.close();
}
