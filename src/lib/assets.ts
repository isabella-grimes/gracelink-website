import manifest from 'virtual:asset-manifest';

/**
 * Helpers around the build-time asset manifest (see build/assetManifest.ts).
 * Paths are relative to /public/assets/.
 */
export interface AssetMeta {
  url: string;
  width?: number;
  height?: number;
}

const EXTENSIONS = ['svg', 'webp', 'png', 'avif', 'jpg', 'jpeg'];

function versioned(rel: string, v?: string): string {
  return v ? `/assets/${rel}?v=${v}` : `/assets/${rel}`;
}

function exact(rel: string): AssetMeta | null {
  const info = manifest[rel];
  if (!info) return null;
  return { url: versioned(rel, info.v), width: info.w, height: info.h };
}

/**
 * URL of a file under /public/assets with its content hash as `?v=`, so browsers
 * fetch a changed image right away instead of a cached copy. Same scheme as
 * build/assetManifest.ts `versionedAssetUrl()` (used by the static HTML).
 */
export function assetUrl(rel: string): string {
  return versioned(rel, manifest[rel]?.v);
}

/**
 * Find an asset by name, whatever format it was saved in: `logos/labayak.svg`
 * also matches `logos/labayak.webp` / `.png`. With `light: true` a
 * `-light` variant (for dark backgrounds) is preferred when it exists.
 */
export function asset(rel: string, opts: { light?: boolean } = {}): AssetMeta | null {
  const base = rel.replace(/\.[a-z0-9]+$/i, '');
  const bases = opts.light ? [`${base}-light`, base] : [base];
  for (const b of bases) {
    if (b === base) {
      const direct = exact(rel);
      if (direct) return direct;
    }
    for (const ext of EXTENSIONS) {
      const found = exact(`${b}.${ext}`);
      if (found) return found;
    }
  }
  return null;
}

/** First existing file among candidates (e.g. prefer .avif → .webp → .jpg). */
export function firstAsset(...rels: string[]): AssetMeta | null {
  for (const rel of rels) {
    const found = exact(rel);
    if (found) return found;
  }
  return null;
}

/** Alternative-format siblings of a raster file, best first. */
export function rasterCandidates(rel: string): string[] {
  const base = rel.replace(/\.(jpe?g|png|webp|avif)$/i, '');
  return [`${base}.avif`, `${base}.webp`, rel, `${base}.png`];
}

/**
 * Optical sizing: square emblems need more height than wide wordmarks to look
 * equally big. `scale` multiplies the default sizes (62/50/42/34 px).
 */
export function opticalHeight(rel: string, scale = 1, opts: { light?: boolean } = {}): number {
  const meta = asset(rel, opts);
  const ratio = meta?.width && meta?.height ? meta.width / meta.height : 3;
  const h = ratio < 1.3 ? 62 : ratio < 2.2 ? 50 : ratio < 3.5 ? 42 : 34;
  return Math.round(h * scale);
}
