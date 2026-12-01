/**
 * Optimises the images you drop into public/assets/:
 *   • certificates/*.jpg|png  →  .webp + .avif next to the original (the site
 *     automatically serves the best format that exists)
 *   • logos/partners/payments *.png  →  .webp copies (SVG is preferred though)
 *
 *   npm run optimize:images
 */
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const assets = path.resolve(import.meta.dirname, '..', 'public', 'assets');
const MAX_WIDTH = 2400;

async function convert(file) {
  const base = file.replace(/\.(jpe?g|png)$/i, '');
  const img = sharp(file).rotate();
  const meta = await img.metadata();
  const pipeline = meta.width && meta.width > MAX_WIDTH ? img.resize({ width: MAX_WIDTH }) : img;
  await pipeline.clone().webp({ quality: 82 }).toFile(`${base}.webp`);
  await pipeline.clone().avif({ quality: 55 }).toFile(`${base}.avif`);
  console.log('✓', path.relative(assets, file), '→ .webp + .avif');
}

for (const dir of ['certificates', 'logos', 'partners', 'payments']) {
  const full = path.join(assets, dir);
  if (!fs.existsSync(full)) continue;
  for (const name of fs.readdirSync(full)) {
    if (/\.(jpe?g|png)$/i.test(name)) await convert(path.join(full, name));
  }
}
console.log('Done. Commit the generated files, then rebuild.');
