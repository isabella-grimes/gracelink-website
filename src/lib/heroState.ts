/**
 * Shared mutable state between the DOM hero (GSAP ScrollTrigger) and the lazy
 * 3D globe. Plain object so the render loop reads it without React re-renders.
 */
export const heroState = {
  /** 0 → top of hero, 1 → globe has flown to Saudi Arabia and shrunk to the corner */
  progress: 0,
  /** Is the hero visible at all (rendering is paused otherwise) */
  visible: true,
};

type Listener = () => void;
const readyListeners = new Set<Listener>();
let globeReady = false;

export function markGlobeReady() {
  globeReady = true;
  readyListeners.forEach((l) => l());
}

export function onGlobeReady(listener: Listener): () => void {
  if (globeReady) listener();
  readyListeners.add(listener);
  return () => readyListeners.delete(listener);
}

export const isGlobeReady = () => globeReady;
