import { Vector3 } from 'three';

export const GLOBE_RADIUS = 1;
const DEG = Math.PI / 180;

/** Matches three.js SphereGeometry UV layout for an equirectangular texture. */
export function latLonToVector3(lat: number, lon: number, radius = GLOBE_RADIUS, target = new Vector3()): Vector3 {
  const phi = (90 - lat) * DEG;
  const theta = (lon + 180) * DEG;
  return target.set(-radius * Math.sin(phi) * Math.cos(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.sin(theta));
}

/** Globe rotation (spin about Y, then tilt about X) that brings lat/lon to face the camera (+Z). */
export function rotationForLatLon(lat: number, lon: number) {
  return { spin: -(lon + 90) * DEG, tilt: lat * DEG };
}

/** Nearest angle equivalent to `target` (mod 2π) relative to `current`, for shortest-path blends. */
export function nearestAngle(current: number, target: number): number {
  const twoPi = Math.PI * 2;
  let d = (target - current) % twoPi;
  if (d > Math.PI) d -= twoPi;
  if (d < -Math.PI) d += twoPi;
  return current + d;
}

/** Points along a great-circle arc lifted above the surface. */
export function arcPoints(from: Vector3, to: Vector3, segments = 64): Vector3[] {
  const a = from.clone().normalize();
  const b = to.clone().normalize();
  const omega = Math.acos(Math.min(1, Math.max(-1, a.dot(b))));
  const sinO = Math.sin(omega) || 1e-6;
  const maxAlt = 0.05 + (omega / Math.PI) * 0.55;
  const pts: Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = a
      .clone()
      .multiplyScalar(Math.sin((1 - t) * omega) / sinO)
      .add(b.clone().multiplyScalar(Math.sin(t * omega) / sinO));
    p.normalize().multiplyScalar(GLOBE_RADIUS * (1.004 + maxAlt * Math.sin(Math.PI * t)));
    pts.push(p);
  }
  return pts;
}

export const smoothstep = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Frame-rate independent damping factor. */
export const damp = (lambda: number, dt: number) => 1 - Math.exp(-lambda * dt);

/**
 * Direction *towards* the sun (world space = view space here, the camera never rotates):
 * from the left, slightly above and in front — a bright day side on the left, a soft
 * terminator and a dark night side on the right, like a backlit planet photo.
 */
export const SUN_DIRECTION = new Vector3(-0.86, 0.34, 0.38).normalize();
