#!/usr/bin/env python3
"""
Splits the GraceLink Group logo into the layers used by the loading animation
(public/assets/logos/loader/): the gold dotted ring, the "G" with circuit lines
(white, as on dark), the gold skyline + road, the globe, and the wordmark.

  python3 scripts/build-loader-layers.py path/to/gracelink-group.png

Expects the transparent group logo (emblem on top, wordmark below).
Needs: pip install pillow numpy
"""
import sys
from collections import deque
import numpy as np
from PIL import Image

src = sys.argv[1]
OUT = 'public/assets/logos/loader/'
im = np.asarray(Image.open(src).convert('RGBA')).astype(np.float32)
alpha_rows = (im[..., 3] > 20).sum(1)
gap = [y for y in range(int(im.shape[0] * 0.45), int(im.shape[0] * 0.75)) if alpha_rows[y] == 0]
CUT = gap[0]
WORD_TOP = CUT
while WORD_TOP + 1 in gap:  # end of the first empty band = top of the Arabic line
    WORD_TOP += 1
E = im[:CUT].copy()
a = E[..., 3]; r, g, b = E[..., 0], E[..., 1], E[..., 2]
H, W = a.shape
ys, xs = np.nonzero(a > 8)
x0, x1, y0, y1 = xs.min() - 6, xs.max() + 7, ys.min() - 6, ys.max() + 7
goldish = (r > b) & (a > 10)
lum = (r + g + b) / 3
white = (~goldish) & (lum > 170) & (a > 10)

# connected components of the gold artwork — ring dots are the small isolated blobs
lab = np.zeros((H, W), np.int32); sizes = [0]; n = 0
for sy, sx in zip(*np.nonzero(goldish)):
    if lab[sy, sx]:
        continue
    n += 1; lab[sy, sx] = n; q = deque([(sy, sx)]); cnt = 0
    while q:
        y, x = q.popleft(); cnt += 1
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                yy, xx = y + dy, x + dx
                if 0 <= yy < H and 0 <= xx < W and goldish[yy, xx] and not lab[yy, xx]:
                    lab[yy, xx] = n; q.append((yy, xx))
    sizes.append(cnt)
small = np.array(sizes) < 900; small[0] = False
Y, X = np.mgrid[0:H, 0:W]
cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
radius = min(x1 - x0, y1 - y0) / 2
ring = small[lab] & goldish & (np.hypot(X - cx, Y - cy) > radius * 0.78)
globe = goldish & ~ring & (X >= x0 + (x1 - x0) * 0.6) & (Y <= y0 + (y1 - y0) * 0.55)
city = (goldish & ~ring & ~globe) | white
g_layer = ~goldish & ~white & (a > 0)

def save(mask, name, whiten):
    L = E.copy(); L[~mask, 3] = 0
    if whiten:
        L[mask, 0:3] = 255
    L = L[y0:y1, x0:x1]
    img = Image.fromarray(L.clip(0, 255).astype(np.uint8), 'RGBA')
    img = img.resize((round(img.width * 368 / img.height), 368), Image.LANCZOS)
    img.save(OUT + name + '.webp', 'WEBP', quality=78, alpha_quality=60, method=6)

save(ring, 'ring', False); save(g_layer, 'g', True); save(city, 'city', False); save(globe, 'globe', False)

Wd = im[WORD_TOP:].copy(); wa = Wd[..., 3]; ys, xs = np.nonzero(wa > 8)
Wd = Wd[max(0, ys.min() - 4):ys.max() + 5, max(0, xs.min() - 4):xs.max() + 5]
navy = Wd[..., 2] > Wd[..., 0] + 8; Wd[navy, 0:3] = 255
img = Image.fromarray(Wd.clip(0, 255).astype(np.uint8), 'RGBA')
img = img.resize((520, round(img.height * 520 / img.width)), Image.LANCZOS)
img.save(OUT + 'word.webp', 'WEBP', quality=78, alpha_quality=60, method=6)
gy, gx = np.nonzero(globe & (a > 60))
print('layers written; globe centre %', round((gx.mean() - x0) / (x1 - x0) * 100, 1), round((gy.mean() - y0) / (y1 - y0) * 100, 1))
