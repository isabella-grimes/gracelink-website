/**
 * Airline logos for the "Airline Partners" section. Built by
 * scripts/build-airlines.mjs from github.com/spydogenesis/airlines-logo into
 * public/assets/airlines/<IATA>.webp. The curated marquee list is tiny and
 * bundled; the full directory (~1,000 airlines) is a separate chunk that only
 * loads when someone opens "Browse all airlines".
 */
import featuredData from './airlines/featured.json';

export interface Airline {
  /** IATA code */
  c: string;
  /** Name */
  n: string;
  w: number;
  h: number;
  /** content hash for cache-busting */
  v: string;
  /** 1 = white/very light logo that needs a dark chip */
  d?: 1;
  /** 1 = no logo in the collection (name/code tile only) */
  p?: 1;
}

export const featuredAirlines = featuredData.items as Airline[];
export const airlineTotal: number = featuredData.total;

export const airlineLogoUrl = (a: Airline) => `/assets/airlines/${a.c}.webp?v=${a.v}`;

let allPromise: Promise<Airline[]> | null = null;
export function loadAllAirlines() {
  allPromise ??= import('./airlines/all.json').then((m) => m.default as Airline[]);
  return allPromise;
}

/**
 * Display size with roughly equal visual weight: wide wordmarks get less
 * height, square emblems more (constant area, clamped).
 */
export function airlineSize(a: Airline, area = 2900, minH = 22, maxH = 42, maxW = 150) {
  let h = Math.min(maxH, Math.max(minH, Math.sqrt((area * a.h) / a.w)));
  let w = (h * a.w) / a.h;
  if (w > maxW) {
    w = maxW;
    h = (w * a.h) / a.w;
  }
  return { width: Math.round(w), height: Math.round(h) };
}
