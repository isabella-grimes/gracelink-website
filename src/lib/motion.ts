/**
 * Shared, allocation-free pointer / device-tilt state.
 * Values are normalised to -1…1 and smoothed by consumers (3D scenes, tilt cards).
 */
export const tilt = { x: 0, y: 0, source: 'none' as 'none' | 'pointer' | 'gyro' };

let started = false;
let gyroActive = false;

function onPointer(e: PointerEvent) {
  if (gyroActive || e.pointerType === 'touch') return;
  tilt.x = (e.clientX / window.innerWidth) * 2 - 1;
  tilt.y = (e.clientY / window.innerHeight) * 2 - 1;
  tilt.source = 'pointer';
}

function onOrientation(e: DeviceOrientationEvent) {
  if (e.gamma == null || e.beta == null) return;
  gyroActive = true;
  // gamma: left/right (-90…90), beta: front/back (-180…180); assume phone held ~45°
  tilt.x = Math.max(-1, Math.min(1, e.gamma / 30));
  tilt.y = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
  tilt.source = 'gyro';
}

export function startTiltTracking() {
  if (started || typeof window === 'undefined') return;
  started = true;
  window.addEventListener('pointermove', onPointer, { passive: true });
  // Android & desktop fire events right away; iOS only after requestGyroPermission() (no-op until then).
  if ('DeviceOrientationEvent' in window) window.addEventListener('deviceorientation', onOrientation, { passive: true });
}

const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** iOS 13+ requires explicit permission (must be called from a tap). */
export function needsGyroPermission(): boolean {
  if (typeof window === 'undefined') return false;
  const DOE = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> } | undefined;
  return !!DOE && typeof DOE.requestPermission === 'function' && isIOS() && !gyroActive;
}

export async function requestGyroPermission(): Promise<boolean> {
  const DOE = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> } | undefined;
  if (!DOE?.requestPermission) return true;
  try {
    const result = await DOE.requestPermission();
    if (result === 'granted') return true;
  } catch {
    /* denied or not from a gesture */
  }
  return false;
}
