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

export function asset(rel: string): AssetMeta | null {
  const info = manifest[rel];
  if (!info) return null;
  return { url: `/assets/${rel}`, width: info.w, height: info.h };
}

/** First existing file among candidates (e.g. prefer .avif → .webp → .jpg). */
export function firstAsset(...rels: string[]): AssetMeta | null {
  for (const rel of rels) {
    const found = asset(rel);
    if (found) return found;
  }
  return null;
}

/** Alternative-format siblings of a raster file, best first. */
export function rasterCandidates(rel: string): string[] {
  const base = rel.replace(/\.(jpe?g|png|webp|avif)$/i, '');
  return [`${base}.avif`, `${base}.webp`, rel];
}
