/**
 * Globe framing shared by the static LCP poster (DOM) and the 3D scene, so the
 * poster and the live globe line up exactly when the canvas fades in.
 * No three.js import here — this module ships in the main bundle.
 */
export const GLOBE_FOV = 35;
/** In the poster image the globe's diameter is this fraction of the image (room for the atmosphere glow). */
export const POSTER_GLOBE_FRACTION = 0.6;
/** Desktop globe diameter as a fraction of the viewport height */
export const DESKTOP_DFRAC = 0.84;

export interface GlobeLayout {
  /** Globe centre as a fraction of the viewport */
  cx: number;
  cy: number;
  /** Globe diameter as a fraction of the viewport height */
  dFrac: number;
  /** Camera distance producing that diameter (globe radius = 1) */
  distance: number;
  isMobile: boolean;
}

export function distanceForDiameter(dFrac: number, fov = GLOBE_FOV): number {
  const tanA = dFrac * Math.tan(((fov / 2) * Math.PI) / 180);
  return 1 / Math.sin(Math.atan(tanA));
}

export function globeLayout(width: number, height: number, rtl = false): GlobeLayout {
  const landscape = width / height > 1.05 && width >= 900;
  if (landscape) {
    const dFrac = DESKTOP_DFRAC;
    return { cx: rtl ? 0.3 : 0.7, cy: 0.52, dFrac, distance: distanceForDiameter(dFrac), isMobile: false };
  }
  // Portrait / tablet: globe in the upper half, text below
  const diameterPx = Math.min(width * 1.02, height * 0.52);
  const dFrac = diameterPx / height;
  return { cx: 0.5, cy: width >= 640 ? 0.36 : 0.34, dFrac, distance: distanceForDiameter(dFrac), isMobile: true };
}
