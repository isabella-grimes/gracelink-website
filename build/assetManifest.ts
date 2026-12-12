import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { imageSize } from 'image-size';
import type { Plugin, ViteDevServer } from 'vite';

/**
 * Exposes `virtual:asset-manifest`: a map of every file that exists under
 * /public/assets (with intrinsic width/height for images).
 *
 * Components use it to decide — at build time, with zero network requests —
 * whether a logo exists. Missing files render a clean text placeholder instead
 * of a broken image (and no 404s show up in the console).
 */
const VIRTUAL_ID = 'virtual:asset-manifest';
const RESOLVED_ID = '\0' + VIRTUAL_ID;
const IMAGE_EXT = /\.(svg|png|jpe?g|webp|avif|gif)$/i;

export interface AssetInfo {
  w?: number;
  h?: number;
  /** Short content hash, appended as ?v= so a changed file gets a new URL (busts browser caches) */
  v?: string;
}

export function contentVersion(buf: Buffer): string {
  return crypto.createHash('md5').update(buf).digest('hex').slice(0, 8);
}

/** `/assets/<rel>?v=<hash>` for build-time HTML; must match src/lib/assets.ts `assetUrl()`. */
export function versionedAssetUrl(rel: string, publicDir = path.resolve('public')): string {
  const file = path.join(publicDir, 'assets', rel);
  return fs.existsSync(file) ? `/assets/${rel}?v=${contentVersion(fs.readFileSync(file))}` : `/assets/${rel}`;
}

function scan(root: string): Record<string, AssetInfo> {
  const out: Record<string, AssetInfo> = {};
  if (!fs.existsSync(root)) return out;
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        // Airline logos (~1,000 files) have their own lazy-loaded index: src/data/airlines/
        if (path.relative(root, full) === 'airlines') continue;
        walk(full);
        continue;
      }
      if (entry.name.startsWith('.')) continue;
      const rel = path.relative(root, full).split(path.sep).join('/');
      const buf = fs.readFileSync(full);
      const info: AssetInfo = { v: contentVersion(buf) };
      if (IMAGE_EXT.test(entry.name)) {
        try {
          const dim = imageSize(buf);
          if (dim.width && dim.height) {
            info.w = dim.width;
            info.h = dim.height;
          }
        } catch {
          /* unreadable image — still listed, just without dimensions */
        }
      }
      out[rel] = info;
    }
  };
  walk(root);
  return out;
}

export function assetManifest(): Plugin {
  let assetsDir = '';
  return {
    name: 'gracelink:asset-manifest',
    configResolved(config) {
      assetsDir = path.join(config.publicDir, 'assets');
    },
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined;
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined;
      return `export default ${JSON.stringify(scan(assetsDir))};`;
    },
    configureServer(server: ViteDevServer) {
      server.watcher.add(assetsDir);
      const refresh = (file: string) => {
        if (!file.startsWith(assetsDir)) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', refresh);
      server.watcher.on('unlink', refresh);
      server.watcher.on('change', refresh);
    },
  };
}
