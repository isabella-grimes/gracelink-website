import { useEffect, useState } from 'react';

const mq = (query: string) => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query) : null);

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => mq(query)?.matches ?? false);
  useEffect(() => {
    const m = mq(query);
    if (!m) return;
    const onChange = () => setMatches(m.matches);
    onChange();
    m.addEventListener('change', onChange);
    return () => m.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

export const prefersReducedMotion = () => mq('(prefers-reduced-motion: reduce)')?.matches ?? false;
export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

/** Mouse / trackpad user (custom cursor, magnetic buttons, hover tilt). */
export const useFinePointer = () => useMediaQuery('(hover: hover) and (pointer: fine)');

export const isCoarsePointer = () => mq('(pointer: coarse)')?.matches ?? false;

/** Rough low-power heuristic: phones, ≤4 cores or ≤4 GB RAM. */
export function isLowPowerDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const smallScreen = mq('(max-width: 767px)')?.matches ?? false;
  const fewCores = (nav.hardwareConcurrency ?? 8) <= 4;
  const lowMemory = (nav.deviceMemory ?? 8) <= 4;
  return smallScreen || fewCores || lowMemory;
}

export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}
