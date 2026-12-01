import { Line, useTexture } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Points,
  PointsMaterial,
  Shape,
  SpriteMaterial,
  SRGBColorSpace,
  Vector3,
} from 'three';
import type { Line2 } from 'three-stdlib';
import { companies, type Company } from '../data/companies';
import type { Lang } from '../data/seo';
import { isLowPowerDevice } from '../lib/media';
import { tilt } from '../lib/motion';
import { showcaseState } from '../lib/showcaseState';
import { FloatingLogo } from './FloatingLogo';
import { damp, smoothstep } from './geo';

type Weight = () => number;

const weightFor = (i: number): Weight => () => 1 - smoothstep(0.18, 0.5, Math.abs(showcaseState.progress - i));

/** Fade a set of materials with the company weight, remembering each one's base opacity. */
function applyWeight(materials: Material[], w: number) {
  for (const m of materials) {
    if (m.userData.base === undefined) m.userData.base = m.opacity;
    m.opacity = (m.userData.base as number) * w;
    m.transparent = true;
  }
}

function radialTexture(inner: string, outer = 'rgba(0,0,0,0)') {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, inner);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/* ───────────────────────── Accents ───────────────────────── */

function BrandGlow({ color, weight }: { color: string; weight: Weight }) {
  const material = useMemo(
    () => new SpriteMaterial({ map: radialTexture('rgba(255,255,255,1)'), color: new Color(color), transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false }),
    [color],
  );
  const ref = useRef<Group>(null);
  useFrame(() => {
    const w = weight();
    applyWeight([material], w);
    if (ref.current) ref.current.visible = w > 0.01;
  });
  return (
    <group ref={ref}>
      <sprite material={material} position={[0, 0.1, -1.6]} scale={[5.2, 5.2, 1]} />
    </group>
  );
}

function GlobeAccent({ weight, animate, color }: { weight: Weight; animate: boolean; color: string }) {
  const day = useTexture('/assets/textures/earth-day-1k.webp');
  day.colorSpace = SRGBColorSpace;
  const group = useRef<Group>(null);
  const earth = useRef<Mesh>(null);
  const plane = useRef<Mesh>(null);
  const mats = useMemo(
    () => ({
      earth: new MeshStandardMaterial({ map: day, roughness: 0.85, metalness: 0, transparent: true }),
      ring: new MeshBasicMaterial({ color, transparent: true, opacity: 0.8 }),
      plane: new MeshBasicMaterial({ color: '#F5C542', side: DoubleSide, transparent: true }),
    }),
    [day, color],
  );
  const planeGeo = useMemo(() => {
    const s = new Shape();
    s.moveTo(0, 1).lineTo(0.12, 0.3).lineTo(1, -0.1).lineTo(1, -0.28).lineTo(0.1, -0.05).lineTo(0.08, -0.6).lineTo(0.35, -0.85).lineTo(0.35, -0.98).lineTo(0, -0.88);
    s.lineTo(-0.35, -0.98).lineTo(-0.35, -0.85).lineTo(-0.08, -0.6).lineTo(-0.1, -0.05).lineTo(-1, -0.28).lineTo(-1, -0.1).lineTo(-0.12, 0.3).lineTo(0, 1);
    const g = new ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false });
    g.center();
    return g;
  }, []);
  const tmp = useMemo(() => new Vector3(), []);

  useFrame(({ clock }, dt) => {
    const w = weight();
    if (group.current) group.current.visible = w > 0.01;
    if (w <= 0.01) return;
    applyWeight(Object.values(mats), w);
    const t = animate ? clock.elapsedTime : 1;
    if (earth.current && animate) earth.current.rotation.y += dt * 0.25;
    if (plane.current) {
      const a = t * 0.9;
      plane.current.position.set(Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0);
      tmp.set(Math.cos(a + 0.1) * 0.98, Math.sin(a + 0.1) * 0.98, 0);
      plane.current.lookAt(plane.current.parent!.localToWorld(tmp.clone()));
      plane.current.rotateZ(Math.PI / 2);
    }
  });

  return (
    <group ref={group} position={[1.1, -0.95, -0.9]} scale={0.85}>
      <mesh ref={earth} material={mats.earth}>
        <sphereGeometry args={[0.6, 48, 32]} />
      </mesh>
      <group rotation={[1.15, 0.25, 0.3]}>
        <mesh material={mats.ring}>
          <torusGeometry args={[0.98, 0.006, 8, 120]} />
        </mesh>
        <mesh ref={plane} material={mats.plane} geometry={planeGeo} scale={0.09} />
      </group>
    </group>
  );
}

function KaabaAccent({ weight, animate, count }: { weight: Weight; animate: boolean; count: number }) {
  const group = useRef<Group>(null);
  const cube = useRef<Group>(null);
  const points = useRef<Points>(null);
  const { geometry, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos.set([(Math.random() - 0.5) * 5.4, (Math.random() - 0.5) * 3.6, -1.6 + Math.random() * 2], i * 3);
      spd[i] = 0.08 + Math.random() * 0.22;
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    return { geometry: g, speeds: spd };
  }, [count]);
  const mats = useMemo(
    () => ({
      particles: new PointsMaterial({ map: radialTexture('rgba(255,225,150,1)'), color: '#E9C46A', size: 0.13, transparent: true, opacity: 0.9, blending: AdditiveBlending, depthWrite: false }),
      stone: new MeshStandardMaterial({ color: '#0d0d12', roughness: 0.55, metalness: 0.2, transparent: true }),
      band: new MeshStandardMaterial({ color: '#C9A24B', roughness: 0.3, metalness: 0.85, emissive: new Color('#6b4f12'), transparent: true }),
    }),
    [],
  );

  useFrame((_, dt) => {
    const w = weight();
    if (group.current) group.current.visible = w > 0.01;
    if (w <= 0.01) return;
    applyWeight(Object.values(mats), w);
    if (!animate) return;
    if (cube.current) cube.current.rotation.y += dt * 0.18;
    const attr = points.current?.geometry.getAttribute('position') as BufferAttribute | undefined;
    if (attr) {
      const arr = attr.array as Float32Array;
      for (let i = 0; i < count; i++) {
        arr[i * 3 + 1] += speeds[i] * dt;
        arr[i * 3] += Math.sin((arr[i * 3 + 1] + i) * 1.7) * dt * 0.03;
        if (arr[i * 3 + 1] > 1.9) arr[i * 3 + 1] = -1.9;
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <group ref={group}>
      <points ref={points} geometry={geometry} material={mats.particles} frustumCulled={false} />
      <group ref={cube} position={[-1.15, -0.95, -1.1]} rotation={[0.18, 0.6, 0]} scale={0.85}>
        <mesh material={mats.stone}>
          <boxGeometry args={[0.8, 0.9, 0.8]} />
        </mesh>
        <mesh material={mats.band} position={[0, 0.2, 0]}>
          <boxGeometry args={[0.82, 0.09, 0.82]} />
        </mesh>
      </group>
    </group>
  );
}

function ChevronAccent({ weight, animate, color }: { weight: Weight; animate: boolean; color: string }) {
  const group = useRef<Group>(null);
  const meshes = useRef<(Mesh | null)[]>([]);
  const geometry = useMemo(() => {
    const s = new Shape();
    s.moveTo(-0.55, -0.12).lineTo(0, 0.42).lineTo(0.55, -0.12).lineTo(0.55, -0.4).lineTo(0, 0.14).lineTo(-0.55, -0.4).lineTo(-0.55, -0.12);
    const g = new ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
    g.center();
    return g;
  }, []);
  const mats = useMemo(
    () => [0, 1, 2].map(() => new MeshStandardMaterial({ color, emissive: new Color(color).multiplyScalar(0.35), roughness: 0.35, metalness: 0.3, transparent: true })),
    [color],
  );

  useFrame(({ clock }) => {
    const w = weight();
    if (group.current) group.current.visible = w > 0.01;
    if (w <= 0.01) return;
    const t = clock.elapsedTime;
    meshes.current.forEach((m, k) => {
      if (!m) return;
      const f = animate ? (t * 0.22 + k / 3) % 1 : 0.2 + k * 0.28;
      m.position.y = f * 2.8 - 1.5;
      m.rotation.y = animate ? Math.sin(t * 0.8 + k) * 0.35 : 0.2;
      const fade = Math.sin(Math.PI * f);
      mats[k].opacity = w * Math.min(1, fade * 1.6);
    });
  });

  return (
    <group ref={group} position={[1.42, -0.55, -1.1]} scale={0.5}>
      {mats.map((mat, k) => (
        <mesh key={k} ref={(el) => void (meshes.current[k] = el)} geometry={geometry} material={mat} />
      ))}
    </group>
  );
}

function TruckAccent({ weight, animate, color }: { weight: Weight; animate: boolean; color: string }) {
  const group = useRef<Group>(null);
  const truck = useRef<Group>(null);
  const parcel = useRef<Group>(null);
  const dashes = useRef<Group>(null);
  const mats = useMemo(
    () => ({
      road: new MeshStandardMaterial({ color: '#1a2453', roughness: 0.9, transparent: true }),
      dash: new MeshBasicMaterial({ color: '#F5C542', transparent: true }),
      body: new MeshStandardMaterial({ color: '#f4f6fb', roughness: 0.4, transparent: true }),
      cab: new MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.2, transparent: true }),
      wheel: new MeshStandardMaterial({ color: '#0b0f1e', roughness: 0.8, transparent: true }),
      parcel: new MeshStandardMaterial({ color: '#C8955A', roughness: 0.8, transparent: true }),
      tape: new MeshStandardMaterial({ color: '#E9D3A9', roughness: 0.6, transparent: true }),
    }),
    [color],
  );

  useFrame(({ clock }) => {
    const w = weight();
    if (group.current) group.current.visible = w > 0.01;
    if (w <= 0.01) return;
    applyWeight(Object.values(mats), w);
    const cycle = animate ? (clock.elapsedTime % 6) / 6 : 0.55;
    const drive = smoothstep(0, 0.62, cycle);
    if (truck.current) {
      truck.current.position.x = -3 + drive * 4.6;
      truck.current.position.y = -1.08 + (animate ? Math.abs(Math.sin(clock.elapsedTime * 14)) * 0.008 : 0);
      truck.current.visible = cycle < 0.66;
    }
    if (parcel.current) {
      const pop = smoothstep(0.6, 0.72, cycle) * (1 - smoothstep(0.92, 1, cycle));
      const back = pop < 1 ? 1 + Math.sin(pop * Math.PI) * 0.25 : 1;
      parcel.current.scale.setScalar(Math.max(0.001, pop * back));
      parcel.current.rotation.y = 0.6 + cycle * 1.5;
    }
    if (dashes.current && animate) dashes.current.position.x = -((clock.elapsedTime * 0.8) % 0.5);
  });

  return (
    <group ref={group} position={[0, -0.25, -0.4]}>
      <mesh material={mats.road} position={[0, -1.25, -0.2]} rotation={[-1.1, 0, 0]}>
        <planeGeometry args={[6.5, 0.7]} />
      </mesh>
      <group ref={dashes}>
        {Array.from({ length: 14 }, (_, i) => (
          <mesh key={i} material={mats.dash} position={[-3.25 + i * 0.5, -1.24, -0.12]} rotation={[-1.1, 0, 0]}>
            <planeGeometry args={[0.22, 0.03]} />
          </mesh>
        ))}
      </group>
      <group ref={truck} scale={0.85}>
        <mesh material={mats.body} position={[-0.12, 0.2, 0]}>
          <boxGeometry args={[0.62, 0.36, 0.32]} />
        </mesh>
        <mesh material={mats.cab} position={[0.32, 0.14, 0]}>
          <boxGeometry args={[0.24, 0.26, 0.3]} />
        </mesh>
        <mesh material={mats.cab} position={[-0.12, 0.2, 0.161]}>
          <planeGeometry args={[0.5, 0.06]} />
        </mesh>
        {[-0.28, 0.06, 0.32].map((x) => (
          <mesh key={x} material={mats.wheel} position={[x, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.08, 16]} />
          </mesh>
        ))}
      </group>
      <group ref={parcel} position={[1.85, -0.85, 0]}>
        <mesh material={mats.parcel}>
          <boxGeometry args={[0.42, 0.34, 0.42]} />
        </mesh>
        <mesh material={mats.tape} position={[0, 0.171, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.08, 0.42]} />
        </mesh>
      </group>
    </group>
  );
}

const TOOL_PATHS = [
  'M14.7 6.3a4 4 0 0 0 5 5l-9.4 9.4a2.1 2.1 0 0 1-3-3zM14.7 6.3a4 4 0 0 1 5.2-3.1L17 6.1l.9 2.1 2.1.9 2.9-2.9a4 4 0 0 1-3.1 5.2', // wrench
  'm15 12-8.4 8.4a2.1 2.1 0 0 1-3-3L12 9M17.6 15 22 10.6l-6.8-6.8-2.8 2.8M14.3 4.5 12 2.2 10.6 3.6l2.3 2.3', // hammer
  'M12 2.7S5.5 9.6 5.5 14.2a6.5 6.5 0 0 0 13 0C18.5 9.6 12 2.7 12 2.7z', // droplet
  'M13 2 4 14h7l-1 8 9-12h-7z', // bolt
  'M12 2v20M4.9 6.5l14.2 11M4.9 17.5l14.2-11', // snowflake
  'M3 4.5h15v6H3zM18 7.5h2.5v5H11v3M9.5 15.5h3v6h-3z', // roller
];

function iconTexture(d: string, color: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.translate(16, 16);
  g.scale(4, 4);
  g.strokeStyle = color;
  g.lineWidth = 1.8;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.shadowColor = color;
  g.shadowBlur = 6;
  g.stroke(new Path2D(d));
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function RoofAccent({ weight, animate, color }: { weight: Weight; animate: boolean; color: string }) {
  const group = useRef<Group>(null);
  const line = useRef<Line2>(null);
  const sprites = useRef<(Group | null)[]>([]);
  const points = useMemo(() => {
    const corners: [number, number][] = [
      [-0.9, -0.7], [-0.9, 0.25], [0, 1.0], [0.42, 0.65], [0.42, 0.92], [0.62, 0.92], [0.62, 0.48], [0.9, 0.25], [0.9, -0.7], [-0.9, -0.7],
    ];
    const out: Vector3[] = [];
    for (let i = 0; i < corners.length - 1; i++) {
      const [x0, y0] = corners[i];
      const [x1, y1] = corners[i + 1];
      const steps = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) * 30));
      for (let s = 0; s < steps; s++) out.push(new Vector3(x0 + ((x1 - x0) * s) / steps, y0 + ((y1 - y0) * s) / steps, 0));
    }
    out.push(new Vector3(-0.9, -0.7, 0));
    return out;
  }, []);
  const toolMats = useMemo(() => TOOL_PATHS.map((d) => new SpriteMaterial({ map: iconTexture(d, '#ffffff'), color: new Color(color).lerp(new Color('#ffffff'), 0.35), transparent: true, depthWrite: false })), [color]);
  const ringPositions = useMemo(
    () => TOOL_PATHS.map((_, k) => {
      const a = Math.PI * (0.95 - (k / (TOOL_PATHS.length - 1)) * 0.9);
      return new Vector3(Math.cos(a) * 1.45, Math.sin(a) * 1.2 - 0.05, 0.2);
    }),
    [],
  );

  useFrame(({ clock }) => {
    const w = weight();
    if (group.current) group.current.visible = w > 0.01;
    if (w <= 0.01) return;
    const cycle = animate ? (clock.elapsedTime % 7) / 7 : 0.6;
    const draw = smoothstep(0, 0.3, cycle);
    const fadeOut = 1 - smoothstep(0.9, 1, cycle);
    const lineObj = line.current;
    if (lineObj) {
      const segs = points.length - 1;
      (lineObj.geometry as unknown as { instanceCount: number }).instanceCount = Math.max(1, Math.floor(segs * draw));
      lineObj.material.opacity = w * fadeOut;
    }
    toolMats.forEach((m, k) => {
      const start = 0.32 + k * 0.06;
      const pop = smoothstep(start, start + 0.06, cycle);
      const s = sprites.current[k];
      if (s) {
        const overshoot = 1 + Math.sin(Math.min(1, pop) * Math.PI) * 0.3;
        s.scale.setScalar(Math.max(0.001, pop * overshoot * 0.75));
        s.position.y = ringPositions[k].y + (animate ? Math.sin(clock.elapsedTime * 1.5 + k) * 0.03 : 0);
      }
      m.opacity = w * fadeOut;
    });
  });

  return (
    <group ref={group} position={[1.38, -1.12, -1.2]} scale={0.34}>
      <Line ref={line as never} points={points} color={color} lineWidth={3} transparent toneMapped={false} />
      {toolMats.map((m, k) => (
        <group key={k} ref={(el) => void (sprites.current[k] = el)} position={ringPositions[k]}>
          <sprite material={m} />
        </group>
      ))}
    </group>
  );
}

/* ───────────────────────── Stage ───────────────────────── */

function BrandLights() {
  const lights = useRef<({ intensity: number } | null)[]>([]);
  useFrame(() => {
    companies.forEach((_, i) => {
      const l = lights.current[i];
      if (l) l.intensity = 28 * weightFor(i)();
    });
  });
  return (
    <>
      {companies.map((c, i) => (
        <pointLight key={c.id} ref={(el) => void (lights.current[i] = el)} color={c.color} position={[-2.2, 1.8, 2.2]} intensity={0} />
      ))}
    </>
  );
}

function CompanyScene({ company, index, lang, animate, lowPower }: { company: Company; index: number; lang: Lang; animate: boolean; lowPower: boolean }) {
  const weight = useMemo(() => weightFor(index), [index]);
  const group = useRef<Group>(null);
  useFrame(() => {
    if (!group.current) return;
    const offset = index - showcaseState.progress;
    group.current.position.y = -offset * 0.9;
    group.current.position.z = -Math.abs(offset) * 0.8;
  });
  return (
    <group ref={group}>
      <BrandGlow color={company.color} weight={weight} />
      <group position={[0, 0.2, 0]}>
        <FloatingLogo src={company.logo} name={company.name[lang]} color={company.color} weight={weight} animate={animate} onDark={company.id === 'labayak'} />
      </group>
      {company.scene === 'globe' && <GlobeAccent weight={weight} animate={animate} color={company.color} />}
      {company.scene === 'kaaba' && <KaabaAccent weight={weight} animate={animate} count={lowPower ? 120 : 260} />}
      {company.scene === 'chevrons' && <ChevronAccent weight={weight} animate={animate} color={company.color} />}
      {company.scene === 'truck' && <TruckAccent weight={weight} animate={animate} color={company.color} />}
      {company.scene === 'roof' && <RoofAccent weight={weight} animate={animate} color={company.color} />}
    </group>
  );
}

function TiltRig({ children, animate }: { children: ReactNode; animate: boolean }) {
  const ref = useRef<Group>(null);
  useFrame((_, dt) => {
    if (!ref.current || !animate) return;
    const k = damp(4, dt);
    ref.current.rotation.y += (tilt.x * 0.32 - ref.current.rotation.y) * k;
    ref.current.rotation.x += (tilt.y * 0.2 - ref.current.rotation.x) * k;
  });
  return <group ref={ref}>{children}</group>;
}

export interface CompanyStageProps {
  active: boolean;
  lang: Lang;
  reducedMotion: boolean;
  onReady?: () => void;
}

function ReadySignal({ onReady }: { onReady?: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (!done.current) {
      done.current = true;
      onReady?.();
    }
  });
  return null;
}

/** Shared WebGL stage for the pinned company showcase (lazy-loaded, desktop only). */
export default function CompanyStage({ active, lang, reducedMotion, onReady }: CompanyStageProps) {
  const lowPower = isLowPowerDevice();
  const animate = !reducedMotion;
  useEffect(() => () => void (showcaseState.progress = 0), []);

  return (
    <Canvas
      dpr={[1, lowPower ? 1.25 : 1.75]}
      frameloop={active ? 'always' : 'never'}
      camera={{ fov: 35, position: [0, 0, 6] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-hidden="true"
      style={{ pointerEvents: 'none' }}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[1, 2, 5]} intensity={2.2} />
      <BrandLights />
      <Suspense fallback={null}>
        <TiltRig animate={animate}>
          {companies.map((c, i) => (
            <CompanyScene key={c.id} company={c} index={i} lang={lang} animate={animate} lowPower={lowPower} />
          ))}
        </TiltRig>
        <ReadySignal onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
