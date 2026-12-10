import { Line, useTexture } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react';
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  EdgesGeometry,
  ExtrudeGeometry,
  Group,
  LineBasicMaterial,
  type Material,
  Mesh,
  MeshBasicMaterial,
  PointsMaterial,
  Shape,
  SpriteMaterial,
  SRGBColorSpace,
  type Texture,
  Vector3,
} from 'three';
import type { Line2 } from 'three-stdlib';
import { companies, type Company } from '../data/companies';
import type { Lang } from '../data/seo';
import { assetUrl } from '../lib/assets';
import { logoSpin } from '../lib/logoSpin';
import { isLowPowerDevice } from '../lib/media';
import { tilt } from '../lib/motion';
import { showcaseState } from '../lib/showcaseState';
import { FloatingLogo } from './FloatingLogo';
import { damp, smoothstep } from './geo';

/**
 * Pinned company showcase. Each company gets its logo floating in front and a
 * large animated, semi-transparent 3D layer *behind* it:
 *   Travel → dotted world map + plane orbit · Labayak → gold wireframe cubes + particles
 *   Digital → rising chevrons · Logistics → route ring with plane / ship / truck
 *   Repair & Maintenance → house outline drawing itself + tools
 */

type Weight = () => number;

/** 1 at the company's scroll position, 0 halfway to the next — no two scenes overlap. */
const weightFor = (i: number): Weight => () => 1 - smoothstep(0.26, 0.48, Math.abs(showcaseState.progress - i));

/** Everything behind the logo is centred here (logo sits at z ≈ 0.3). */
const BEHIND: [number, number, number] = [0, 0.15, -1.3];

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

/** Stroke an SVG path (24×24 icon grid) into a sprite texture. */
function iconTexture(d: string, color = '#ffffff', fill = false) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.translate(16, 16);
  g.scale(4, 4);
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = 1.9;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const p = new Path2D(d);
  if (fill) g.fill(p);
  else g.stroke(p);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

const ICON = {
  plane: 'M10.5 13.5 3 11l1.5-1.5 7.5 1L16.5 6a2.1 2.1 0 0 1 3 3L15 13.5l1 7.5-1.5 1.5-2.5-7.5L9 18v2.5L7.5 22l-1-3.5L3 17.5 4.5 16H7z',
  ship: 'M2.5 15h19l-2.6 5H5.1zM5.5 15v-5h13v5M8.5 10V6.5h7V10M12 6.5V3',
  truck: 'M2 6h11v10H2zM13 9h4.5l3.5 3.5V16h-8M8 17.5a2 2 0 1 1-4 0a2 2 0 1 1 4 0M19 17.5a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
};

const TOOL_PATHS = [
  'M14.7 6.3a4 4 0 0 0 5 5l-9.4 9.4a2.1 2.1 0 0 1-3-3zM14.7 6.3a4 4 0 0 1 5.2-3.1L17 6.1l.9 2.1 2.1.9 2.9-2.9a4 4 0 0 1-3.1 5.2', // wrench
  'm15 12-8.4 8.4a2.1 2.1 0 0 1-3-3L12 9M17.6 15 22 10.6l-6.8-6.8-2.8 2.8M14.3 4.5 12 2.2 10.6 3.6l2.3 2.3', // hammer
  'M12 2.7S5.5 9.6 5.5 14.2a6.5 6.5 0 0 0 13 0C18.5 9.6 12 2.7 12 2.7z', // droplet
  'M13 2 4 14h7l-1 8 9-12h-7z', // bolt
  'M12 2v20M4.9 6.5l14.2 11M4.9 17.5l14.2-11', // snowflake
  'M3 4.5h15v6H3zM18 7.5h2.5v5H11v3M9.5 15.5h3v6h-3z', // roller
];

/* ───────────────────────── Shared layers ───────────────────────── */

function BrandGlow({ color, weight }: { color: string; weight: Weight }) {
  const material = useMemo(
    () => new SpriteMaterial({ map: radialTexture('rgba(255,255,255,1)'), color: new Color(color), transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false }),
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
      <sprite material={material} position={[0, 0.1, -2.4]} scale={[6, 6, 1]} renderOrder={-2} />
    </group>
  );
}

/* ───────────────────────── Travel: dotted world + plane orbit ───────────────────────── */

function TravelAccent({ weight, animate, color, lowPower }: { weight: Weight; animate: boolean; color: string; lowPower: boolean }) {
  const water = useTexture(assetUrl('textures/earth-specular-1k.webp')) as Texture;
  const group = useRef<Group>(null);
  const globe = useRef<Group>(null);
  const plane = useRef<Group>(null);
  const orbitLine = useRef<Line2>(null);

  // Fibonacci sphere, keep only points that fall on land (water map is white over oceans)
  const geometry = useMemo(() => {
    const img = water.image as CanvasImageSource & { width: number; height: number };
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    g.drawImage(img, 0, 0, 512, 256);
    const data = g.getImageData(0, 0, 512, 256).data;
    const N = lowPower ? 4000 : 7000;
    const R = 1.45;
    const pts: number[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      const x = Math.cos(th) * r;
      const z = Math.sin(th) * r;
      const lat = Math.asin(y);
      const lon = Math.atan2(z, -x); // matches latLonToVector3 / SphereGeometry UVs
      const u = ((lon / (2 * Math.PI)) + 1) % 1;
      const v = 0.5 - lat / Math.PI;
      const px = Math.min(511, Math.floor(u * 512));
      const py = Math.min(255, Math.floor(v * 256));
      if (data[(py * 512 + px) * 4] < 110) pts.push(x * R, y * R, z * R);
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(new Float32Array(pts), 3));
    return geo;
  }, [water, lowPower]);

  const mats = useMemo(
    () => ({
      dots: new PointsMaterial({ map: radialTexture('rgba(255,255,255,1)'), color: new Color(color).lerp(new Color('#ffffff'), 0.35), size: 0.1, transparent: true, opacity: 0.5, depthWrite: false, alphaTest: 0.05 }),
      rim: new MeshBasicMaterial({ color, transparent: true, opacity: 0.05, depthWrite: false }),
      plane: new SpriteMaterial({ map: iconTexture(ICON.plane, '#ffffff', true), color: new Color('#F5B70A'), transparent: true, depthWrite: false }),
    }),
    [color],
  );

  const orbit = useMemo(() => {
    const pts: Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      pts.push(new Vector3(Math.cos(a) * 2.05, Math.sin(a) * 0.62, Math.sin(a) * 0.9));
    }
    return pts;
  }, []);

  useFrame(({ clock }, dt) => {
    const w = weight();
    if (group.current) group.current.visible = w > 0.01;
    if (w <= 0.01) return;
    applyWeight(Object.values(mats), w);
    if (orbitLine.current) orbitLine.current.material.opacity = 0.55 * w;
    if (animate && globe.current) globe.current.rotation.y += dt * 0.12;
    const a = animate ? clock.elapsedTime * 0.55 : 0.6;
    if (plane.current) {
      plane.current.position.set(Math.cos(a) * 2.05, Math.sin(a) * 0.62, Math.sin(a) * 0.9);
      // heading along the ellipse, projected on screen
      const dx = -Math.sin(a) * 2.05;
      const dy = Math.cos(a) * 0.62;
      mats.plane.rotation = Math.atan2(dy, dx) - Math.PI / 4;
    }
  });

  return (
    <group ref={group} position={BEHIND}>
      <group ref={globe} rotation={[0.35, 0, 0]}>
        <points geometry={geometry} material={mats.dots} frustumCulled={false} />
      </group>
      <mesh material={mats.rim}>
        <sphereGeometry args={[1.47, 48, 32]} />
      </mesh>
      <group rotation={[0, 0, -0.18]}>
        <Line ref={orbitLine as never} points={orbit} color="#F5B70A" lineWidth={1.4} dashed dashSize={0.08} gapSize={0.06} transparent opacity={0.55} depthWrite={false} />
        <group ref={plane}>
          <sprite material={mats.plane} scale={[0.34, 0.34, 1]} />
        </group>
      </group>
    </group>
  );
}

/* ───────────────────────── Labayak: gold wireframe cubes + particles ───────────────────────── */

function LabayakAccent({ weight, animate, count }: { weight: Weight; animate: boolean; count: number }) {
  const group = useRef<Group>(null);
  const outer = useRef<Group>(null);
  const inner = useRef<Group>(null);
  const points = useRef<{ geometry: BufferGeometry } | null>(null);
  const { geometry, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos.set([(Math.random() - 0.5) * 5, (Math.random() - 0.5) * 4.4, (Math.random() - 0.5) * 2.4], i * 3);
      spd[i] = 0.08 + Math.random() * 0.22;
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    return { geometry: g, speeds: spd };
  }, [count]);
  const edges = useMemo(() => ({ big: new EdgesGeometry(new BoxGeometry(2.3, 2.3, 2.3)), small: new EdgesGeometry(new BoxGeometry(1.5, 1.5, 1.5)) }), []);
  const mats = useMemo(
    () => ({
      particles: new PointsMaterial({ map: radialTexture('rgba(255,225,150,1)'), color: '#E9C46A', size: 0.09, transparent: true, opacity: 0.9, blending: AdditiveBlending, depthWrite: false }),
      outer: new LineBasicMaterial({ color: '#D9B25A', transparent: true, opacity: 0.6, depthWrite: false }),
      inner: new LineBasicMaterial({ color: '#E9C46A', transparent: true, opacity: 0.35, depthWrite: false }),
    }),
    [],
  );

  useFrame((_, dt) => {
    const w = weight();
    if (group.current) group.current.visible = w > 0.01;
    if (w <= 0.01) return;
    applyWeight(Object.values(mats), w);
    if (!animate) return;
    if (outer.current) outer.current.rotation.y += dt * 0.16;
    if (inner.current) inner.current.rotation.y -= dt * 0.24;
    const attr = points.current?.geometry.getAttribute('position') as BufferAttribute | undefined;
    if (attr) {
      const arr = attr.array as Float32Array;
      for (let i = 0; i < count; i++) {
        arr[i * 3 + 1] += speeds[i] * dt;
        arr[i * 3] += Math.sin((arr[i * 3 + 1] + i) * 1.7) * dt * 0.03;
        if (arr[i * 3 + 1] > 2.2) arr[i * 3 + 1] = -2.2;
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <group ref={group}>
      <points ref={points as never} geometry={geometry} material={mats.particles} frustumCulled={false} position={[0, 0, -0.6]} />
      <group position={BEHIND} rotation={[0.42, 0, 0]}>
        <group ref={outer}>
          <lineSegments geometry={edges.big} material={mats.outer} />
        </group>
        <group ref={inner} rotation={[0, Math.PI / 4, 0]}>
          <lineSegments geometry={edges.small} material={mats.inner} />
        </group>
      </group>
    </group>
  );
}

/* ───────────────────────── Digital: rising chevrons ───────────────────────── */

function DigitalAccent({ weight, animate, color }: { weight: Weight; animate: boolean; color: string }) {
  const group = useRef<Group>(null);
  const meshes = useRef<(Mesh | null)[]>([]);
  const geometry = useMemo(() => {
    const s = new Shape();
    s.moveTo(-0.55, -0.12).lineTo(0, 0.42).lineTo(0.55, -0.12).lineTo(0.55, -0.4).lineTo(0, 0.14).lineTo(-0.55, -0.4).lineTo(-0.55, -0.12);
    const g = new ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 });
    g.center();
    return g;
  }, []);
  const mats = useMemo(() => [0, 1, 2, 3].map(() => new MeshBasicMaterial({ color, transparent: true, opacity: 0.3, depthWrite: false })), [color]);

  useFrame(({ clock }) => {
    const w = weight();
    if (group.current) group.current.visible = w > 0.01;
    if (w <= 0.01) return;
    const t = clock.elapsedTime;
    meshes.current.forEach((m, k) => {
      if (!m) return;
      const f = animate ? (t * 0.16 + k / 4) % 1 : 0.15 + k * 0.22;
      m.position.y = f * 4 - 2;
      m.rotation.y = animate ? Math.sin(t * 0.6 + k) * 0.25 : 0;
      mats[k].opacity = 0.22 * w * Math.min(1, Math.sin(Math.PI * f) * 1.8);
    });
  });

  return (
    <group ref={group} position={BEHIND} scale={1.6}>
      {mats.map((mat, k) => (
        <mesh key={k} ref={(el) => void (meshes.current[k] = el)} geometry={geometry} material={mat} />
      ))}
    </group>
  );
}

/* ───────────────────────── Logistics: route ring with plane, ship, truck ───────────────────────── */

function LogisticsAccent({ weight, animate, color }: { weight: Weight; animate: boolean; color: string }) {
  const group = useRef<Group>(null);
  const ring = useRef<Line2>(null);
  const inner = useRef<Line2>(null);
  const vehicles = useRef<(Group | null)[]>([]);
  const RX = 1.95;
  const RY = 1.45;
  const route = useMemo(() => Array.from({ length: 129 }, (_, i) => {
    const a = (i / 128) * Math.PI * 2;
    return new Vector3(Math.cos(a) * RX, Math.sin(a) * RY, 0);
  }), []);
  const innerRoute = useMemo(() => Array.from({ length: 97 }, (_, i) => {
    const a = (i / 96) * Math.PI * 2;
    return new Vector3(Math.cos(a) * 1.35, Math.sin(a) * 1.0, 0);
  }), []);
  const mats = useMemo(
    () => [ICON.plane, ICON.ship, ICON.truck].map((d, i) => new SpriteMaterial({ map: iconTexture(d, '#ffffff', i === 0), color: new Color(color), transparent: true, depthWrite: false })),
    [color],
  );
  const hubs = useMemo(() => new MeshBasicMaterial({ color, transparent: true, opacity: 0.6, depthWrite: false }), [color]);

  useFrame(({ clock }) => {
    const w = weight();
    if (group.current) group.current.visible = w > 0.01;
    if (w <= 0.01) return;
    applyWeight([...mats, hubs], w);
    if (ring.current) {
      ring.current.material.opacity = 0.5 * w;
      if (animate) ring.current.material.dashOffset -= 0.004;
    }
    if (inner.current) inner.current.material.opacity = 0.22 * w;
    const t = animate ? clock.elapsedTime * 0.18 : 0.1;
    vehicles.current.forEach((v, k) => {
      if (!v) return;
      const a = t + (k * Math.PI * 2) / 3;
      v.position.set(Math.cos(a) * RX, Math.sin(a) * RY, 0.01);
    });
  });

  return (
    <group ref={group} position={BEHIND}>
      <Line ref={ring as never} points={route} color={color} lineWidth={2} dashed dashSize={0.14} gapSize={0.09} transparent opacity={0.5} depthWrite={false} />
      <Line ref={inner as never} points={innerRoute} color={color} lineWidth={1} transparent opacity={0.22} depthWrite={false} />
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const a = (k / 6) * Math.PI * 2 + 0.5;
        return (
          <mesh key={k} material={hubs} position={[Math.cos(a) * RX, Math.sin(a) * RY, 0]}>
            <circleGeometry args={[0.045, 16]} />
          </mesh>
        );
      })}
      {mats.map((m, k) => (
        <group key={k} ref={(el) => void (vehicles.current[k] = el)}>
          <sprite material={m} scale={[0.42, 0.42, 1]} />
        </group>
      ))}
    </group>
  );
}

/* ───────────────────────── Repair & Maintenance: house outline + tools ───────────────────────── */

function RepairAccent({ weight, animate, color }: { weight: Weight; animate: boolean; color: string }) {
  const group = useRef<Group>(null);
  const line = useRef<Line2>(null);
  const sprites = useRef<(Group | null)[]>([]);
  const points = useMemo(() => {
    const corners: [number, number][] = [
      [-1.2, -1.15], [-1.2, 0.25], [0, 1.35], [0.55, 0.85], [0.55, 1.2], [0.85, 1.2], [0.85, 0.57], [1.2, 0.25], [1.2, -1.15], [-1.2, -1.15],
    ];
    const out: Vector3[] = [];
    for (let i = 0; i < corners.length - 1; i++) {
      const [x0, y0] = corners[i];
      const [x1, y1] = corners[i + 1];
      const steps = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) * 30));
      for (let s = 0; s < steps; s++) out.push(new Vector3(x0 + ((x1 - x0) * s) / steps, y0 + ((y1 - y0) * s) / steps, 0));
    }
    out.push(new Vector3(-1.2, -1.15, 0));
    return out;
  }, []);
  const toolMats = useMemo(() => TOOL_PATHS.map((d) => new SpriteMaterial({ map: iconTexture(d), color: new Color(color), transparent: true, depthWrite: false })), [color]);
  const ringPositions = useMemo(
    () => TOOL_PATHS.map((_, k) => {
      const a = (k / TOOL_PATHS.length) * Math.PI * 2 + Math.PI / 2;
      return new Vector3(Math.cos(a) * 1.95, Math.sin(a) * 1.55, 0.3);
    }),
    [],
  );

  useFrame(({ clock }) => {
    const w = weight();
    if (group.current) group.current.visible = w > 0.01;
    if (w <= 0.01) return;
    const cycle = animate ? (clock.elapsedTime % 8) / 8 : 0.6;
    const draw = smoothstep(0, 0.35, cycle);
    const fadeOut = 1 - smoothstep(0.9, 1, cycle);
    const lineObj = line.current;
    if (lineObj) {
      const segs = points.length - 1;
      (lineObj.geometry as unknown as { instanceCount: number }).instanceCount = Math.max(1, Math.floor(segs * draw));
      lineObj.material.opacity = 0.5 * w * fadeOut;
    }
    toolMats.forEach((m, k) => {
      const start = 0.3 + k * 0.06;
      const pop = smoothstep(start, start + 0.06, cycle);
      const s = sprites.current[k];
      if (s) {
        const overshoot = 1 + Math.sin(Math.min(1, pop) * Math.PI) * 0.3;
        s.scale.setScalar(Math.max(0.001, pop * overshoot * 0.42));
        s.position.y = ringPositions[k].y + (animate ? Math.sin(clock.elapsedTime * 1.5 + k) * 0.04 : 0);
      }
      m.opacity = 0.85 * w * fadeOut;
    });
  });

  return (
    <group ref={group} position={BEHIND}>
      <Line ref={line as never} points={points} color={color} lineWidth={3} transparent opacity={0.5} toneMapped={false} depthWrite={false} />
      {toolMats.map((m, k) => (
        <group key={k} ref={(el) => void (sprites.current[k] = el)} position={ringPositions[k]}>
          <sprite material={m} />
        </group>
      ))}
    </group>
  );
}

/* ───────────────────────── Stage ───────────────────────── */

function CompanyScene({ company, index, lang, animate, lowPower, dark }: { company: Company; index: number; lang: Lang; animate: boolean; lowPower: boolean; dark: boolean }) {
  const weight = useMemo(() => weightFor(index), [index]);
  const group = useRef<Group>(null);
  useFrame(() => {
    if (!group.current) return;
    const offset = index - showcaseState.progress;
    group.current.position.y = -offset * 0.8;
    group.current.position.z = -Math.abs(offset) * 1.2;
  });
  return (
    <group ref={group}>
      <BrandGlow color={company.color} weight={weight} />
      {company.scene === 'globe' && <TravelAccent weight={weight} animate={animate} color={company.color} lowPower={lowPower} />}
      {company.scene === 'kaaba' && <LabayakAccent weight={weight} animate={animate} count={lowPower ? 120 : 240} />}
      {company.scene === 'chevrons' && <DigitalAccent weight={weight} animate={animate} color={company.color} />}
      {company.scene === 'truck' && <LogisticsAccent weight={weight} animate={animate} color={company.color} />}
      {company.scene === 'roof' && <RepairAccent weight={weight} animate={animate} color={company.color} />}
      <group position={[0, 0.15, 0.3]}>
        <FloatingLogo
          src={company.logo}
          name={company.name[lang]}
          color={company.color}
          weight={weight}
          animate={animate}
          onDark={company.id === 'labayak' || dark}
          back={{ eyebrow: company.eyebrow[lang], title: company.name[lang], tagline: company.tagline?.[lang] }}
          spin
        />
      </group>
    </group>
  );
}

function TiltRig({ children, animate }: { children: ReactNode; animate: boolean }) {
  const ref = useRef<Group>(null);
  useFrame((_, dt) => {
    if (!ref.current || !animate) return;
    const k = damp(4, dt);
    ref.current.rotation.y += (tilt.x * 0.28 - ref.current.rotation.y) * k;
    ref.current.rotation.x += (tilt.y * 0.18 - ref.current.rotation.x) * k;
  });
  return <group ref={ref}>{children}</group>;
}

/** Eases the logo toward its resting face after a drag or flip (src/lib/logoSpin.ts). */
function SpinDriver({ animate }: { animate: boolean }) {
  useFrame((_, dt) => {
    // Turn toward the mouse while it moves over the stage
    logoSpin.hoverCur = animate ? logoSpin.hoverCur + (logoSpin.hover - logoSpin.hoverCur) * damp(5, dt) : 0;
    if (logoSpin.dragging) return;
    if (!animate) {
      logoSpin.angle = logoSpin.target;
      return;
    }
    const diff = logoSpin.target - logoSpin.angle;
    logoSpin.angle = Math.abs(diff) < 1e-4 ? logoSpin.target : logoSpin.angle + diff * damp(6.5, dt);
  });
  return null;
}

export interface CompanyStageProps {
  active: boolean;
  lang: Lang;
  reducedMotion: boolean;
  /** Dark theme → white (-light) logos */
  dark?: boolean;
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
export default function CompanyStage({ active, lang, reducedMotion, dark = false, onReady }: CompanyStageProps) {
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
      <ambientLight intensity={1} />
      <Suspense fallback={null}>
        <TiltRig animate={animate}>
          {companies.map((c, i) => (
            <CompanyScene key={c.id} company={c} index={i} lang={lang} animate={animate} lowPower={lowPower} dark={dark} />
          ))}
        </TiltRig>
        <SpinDriver animate={animate} />
        <ReadySignal onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
