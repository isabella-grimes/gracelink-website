#!/usr/bin/env python3
"""
Remove a fake transparency checkerboard that was baked into a logo image
(common with JPGs exported from design tools / AI generators).

  python3 scripts/remove-checkerboard.py input.jpg output.png [--mode single|multi]

  single  one-colour ink (e.g. the navy travel logo): alpha comes from the ink's
          chroma, which is exact on a grey/white checker → cleanest edges.
  multi   several saturated colours (e.g. teal + navy): anything clearly coloured
          is kept, neutral greys/whites become transparent.

Needs: pip install pillow numpy
"""
import sys
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
mode = sys.argv[sys.argv.index('--mode') + 1] if '--mode' in sys.argv else 'single'
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)

if mode == 'single':
    r, b = im[..., 0], im[..., 2]
    chroma = b - r if np.median((b - r)[im.mean(axis=2) < 90]) > 0 else np.abs(b - r)
    lum = im.mean(axis=2)
    k = np.percentile(chroma[(lum < 90) & (chroma > 20)], 60)
    ink = np.median(im[(lum < 90) & (chroma > k * 0.9)], axis=0)
    a = np.clip((chroma - 5) / (k - 5), 0, 1)
    mix = np.clip((a - 0.6) / 0.35, 0, 1)[..., None]
    col = ink * (1 - mix) + im * mix
else:
    chroma = im.max(axis=2) - im.min(axis=2)
    a = np.clip((chroma - 8) / 30, 0, 1)
    bg = 245.0
    col = np.where(a[..., None] > 0.02, bg + (im - bg) / np.maximum(a[..., None], 0.02), im)

rgba = np.dstack([col.clip(0, 255), a * 255]).astype(np.uint8)
img = Image.fromarray(rgba, 'RGBA')
box = Image.fromarray((a > 0.12).astype(np.uint8) * 255).getbbox()
if box:
    pad = 8
    img = img.crop((max(0, box[0] - pad), max(0, box[1] - pad), min(img.width, box[2] + pad), min(img.height, box[3] + pad)))
img.save(out)
print(f'saved {out} {img.size}')
