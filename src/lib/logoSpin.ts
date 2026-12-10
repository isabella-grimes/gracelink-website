/**
 * Shared drag / flip state for the showcase's 3D logo. DOM pointer handlers
 * (src/sections/Companies.tsx) write it; the WebGL stage reads it every frame.
 * Angles are radians around the vertical axis; a multiple of π is a resting face
 * (even = front logo, odd = back with the company name).
 */
export const logoSpin = { angle: 0, target: 0, vel: 0, dragging: false, hover: 0, hoverCur: 0 };

/** How far (radians) the logo turns to follow the mouse across the stage */
export const HOVER_TURN = 0.6;

const PI = Math.PI;

/** Flip to the other face (click, tap, keyboard). */
export function flipLogo() {
  logoSpin.vel = 0;
  logoSpin.target = Math.round(logoSpin.target / PI) * PI + PI;
}

/** After a drag: carry the momentum a little, then settle on the nearest face. */
export function releaseLogo() {
  logoSpin.dragging = false;
  const projected = logoSpin.angle + Math.max(-12, Math.min(12, logoSpin.vel)) * 0.22;
  logoSpin.target = Math.round(projected / PI) * PI;
  logoSpin.vel = 0;
}

/** Back to the front face by the shortest way (when the showcase moves to another company). */
export function resetLogo() {
  logoSpin.dragging = false;
  logoSpin.vel = 0;
  logoSpin.target = Math.round(logoSpin.angle / (2 * PI)) * 2 * PI;
}

/** True while the resting face is the back. */
export function logoShowsBack(): boolean {
  return Math.abs(Math.round(logoSpin.target / PI)) % 2 === 1;
}
