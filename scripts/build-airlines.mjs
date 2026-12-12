/**
 * Builds the airline logo set used by the "Airline Partners" section.
 *
 *   git clone --depth 1 https://github.com/spydogenesis/airlines-logo.git /tmp/airlines-logo
 *   node scripts/build-airlines.mjs /tmp/airlines-logo
 *
 * For every IATA code it takes the full wordmark (200x200/) when there is one,
 * otherwise the compact mark (200x200_v2/), trims the empty margins, and writes
 * public/assets/airlines/<CODE>.webp at full resolution. It also writes
 *   src/data/airlines/all.json       every airline  { c, n, w, h, v, d? }
 *   src/data/airlines/featured.json  { total, items } — the curated marquee list
 * `d: 1` marks logos that are white/very light and need a dark chip.
 * `p: 1` marks airlines that only have the collection's generic grey tail
 * placeholder: no image is written, the directory shows a name/code tile.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const src = process.argv[2];
if (!src || !fs.existsSync(path.join(src, 'airlines.json'))) {
  console.error('Usage: node scripts/build-airlines.mjs <path to airlines-logo checkout>');
  process.exit(1);
}
const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, 'public/assets/airlines');
const dataDir = path.join(root, 'src/data/airlines');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(dataDir, { recursive: true });

/** Marquee order: Saudi & Gulf first, then the routes GraceLink's customers fly most. */
const FEATURED = `SV XY F3 EK QR EY GF WY KU J9 G9 FZ MS RJ ME TK PC PK PA ER AI IX 6E UL BG BS
  BA VS LH AF KL LX OS IB A3 LO AY ET KQ AT TU SA TG SQ MH GA PR CX KE JL NH UA AA DL AC QF W6 U2 J2 HY KC`.split(/\s+/);

/** Fix names that are wrong or outdated in the source list. */
const NAME_FIX = { LH: 'Lufthansa', BG: 'Biman Bangladesh Airlines', PK: 'PIA Pakistan International Airlines', NH: 'ANA All Nippon Airways' };

const names = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(src, 'airlines.json'), 'utf8')).map((a) => [a.iata_code, a.name.trim()]));
const dirA = path.join(src, 'airlines-logo/200x200');
const dirB = path.join(src, 'airlines-logo/200x200_v2');
const codes = [...new Set([...fs.readdirSync(dirA), ...fs.readdirSync(dirB)].filter((f) => f.endsWith('.png')).map((f) => f.slice(0, -4)))].sort();

async function processLogo(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  let hasAlpha = false;
  for (let i = 3; i < data.length; i += 4) if (data[i] < 250) { hasAlpha = true; break; }
  // A pixel "counts" if it is visible (transparent PNGs) or not near-white (logos on white).
  const counts = (i) => (hasAlpha ? data[i + 3] > 24 : Math.min(data[i], data[i + 1], data[i + 2]) < 238);
  let x0 = W, y0 = H, x1 = -1, y1 = -1, n = 0, lumSum = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (!counts(i)) continue;
      n++;
      lumSum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  if (n < 40 || x1 - x0 < 8 || y1 - y0 < 4) return null; // blank / placeholder image
  const pad = 2;
  const left = Math.max(0, x0 - pad), top = Math.max(0, y0 - pad);
  const width = Math.min(W, x1 + pad + 1) - left, height = Math.min(H, y1 + pad + 1) - top;
  const buf = await sharp(file).ensureAlpha().extract({ left, top, width, height }).webp({ quality: 90, alphaQuality: 100, effort: 6 }).toBuffer();
  return { buf, w: width, h: height, light: hasAlpha && lumSum / n > 228 };
}

// The compact set reuses one generic grey tail for airlines without a logo.
const md5 = (f) => crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex');
const tally = {};
for (const f of fs.readdirSync(dirB)) tally[md5(path.join(dirB, f))] = (tally[md5(path.join(dirB, f))] ?? 0) + 1;
const placeholderHash = Object.entries(tally).sort((a, b) => b[1] - a[1])[0][0];

const all = [];
let skipped = 0, bytes = 0;
for (const c of codes) {
  const file = fs.existsSync(path.join(dirA, `${c}.png`)) ? path.join(dirA, `${c}.png`) : path.join(dirB, `${c}.png`);
  const name = NAME_FIX[c] ?? names[c];
  if (name && md5(file) === placeholderHash) {
    all.push({ c, n: name, w: 0, h: 0, v: '', p: 1 });
    continue;
  }
  const r = name ? await processLogo(file) : null;
  if (!r) { skipped++; continue; }
  fs.writeFileSync(path.join(outDir, `${c}.webp`), r.buf);
  bytes += r.buf.length;
  all.push({ c, n: name, w: r.w, h: r.h, v: crypto.createHash('md5').update(r.buf).digest('hex').slice(0, 8), ...(r.light ? { d: 1 } : {}) });
}
all.sort((a, b) => a.n.localeCompare(b.n, 'en', { sensitivity: 'base' }));
const byCode = Object.fromEntries(all.map((a) => [a.c, a]));
const featured = FEATURED.map((c) => byCode[c]).filter((a) => a && !a.p);
fs.writeFileSync(path.join(dataDir, 'all.json'), JSON.stringify(all));
fs.writeFileSync(path.join(dataDir, 'featured.json'), JSON.stringify({ total: all.length, items: featured }));
console.log(`✓ ${all.length} airlines, ${all.filter((a) => !a.p).length} with logos (${(bytes / 1024 / 1024).toFixed(2)} MB), ${featured.length} featured, ${skipped} skipped`);
