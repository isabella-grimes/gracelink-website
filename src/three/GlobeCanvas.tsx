import { PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Suspense, useState } from 'react';
import { GLOBE_FOV } from '../lib/globeLayout';
import { isLowPowerDevice } from '../lib/media';
import { SUN_DIRECTION } from './geo';
import { Globe } from './Globe';
import { PinOverlay } from './Pins';
import { Stars } from './Stars';

export interface GlobeCanvasProps {
  /** false pauses rendering entirely (off-screen or hidden tab) */
  active: boolean;
  rtl: boolean;
  reducedMotion: boolean;
  poster?: boolean;
}

/** Lazy-loaded hero scene (dynamic import keeps three.js out of the critical path). */
export default function GlobeCanvas({ active, rtl, reducedMotion, poster = false }: GlobeCanvasProps) {
  const lowPower = isLowPowerDevice();
  const maxDpr = poster ? 2 : lowPower ? 1.5 : Math.min(2, window.devicePixelRatio || 1);
  const [dpr, setDpr] = useState(lowPower ? Math.min(1.25, maxDpr) : maxDpr);
  const quality = lowPower && !poster ? 'low' : 'high';

  return (
    <div className="absolute inset-0">
      <Canvas
        dpr={dpr}
        frameloop={active || poster ? 'always' : 'never'}
        camera={{ fov: GLOBE_FOV, position: [0, 0, 4], near: 0.1, far: 200 }}
        gl={{ antialias: !lowPower || poster, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: poster }}
        flat
        style={{ touchAction: 'pan-y', cursor: poster ? undefined : 'grab' }}
        aria-hidden="true"
        tabIndex={-1}
      >
        {!poster && (
          <PerformanceMonitor
            flipflops={3}
            onDecline={() => setDpr(1)}
            onIncline={() => setDpr(maxDpr)}
            onFallback={() => setDpr(1)}
          />
        )}
        {/* faint blue fill keeps the night side readable; warm-white sun from the left */}
        <ambientLight intensity={0.1} color="#5a6fa8" />
        <directionalLight position={SUN_DIRECTION.clone().multiplyScalar(10).toArray()} intensity={3.1} color="#fff4e6" />
        {!poster && <Stars count={lowPower ? 700 : 1600} animate={!reducedMotion} />}
        <Suspense fallback={null}>
          <Globe quality={quality} reducedMotion={reducedMotion} rtl={rtl} poster={poster} />
        </Suspense>
      </Canvas>
      {!poster && <PinOverlay />}
    </div>
  );
}
