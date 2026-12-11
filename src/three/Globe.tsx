import { assetUrl } from '../lib/assets';
import { useTexture } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Color, Group, Mesh, MeshPhongMaterial, SRGBColorSpace, TextureLoader, type PerspectiveCamera, type Texture } from 'three';
import { saudiFocus } from '../data/locations';
import { heroState, markGlobeReady } from '../lib/heroState';
import { distanceForDiameter, globeLayout, GLOBE_FOV, POSTER_GLOBE_FRACTION } from '../lib/globeLayout';
import { Atmosphere } from './Atmosphere';
import { FlightArcs } from './FlightArcs';
import { damp, lerp, nearestAngle, rotationForLatLon, smoothstep } from './geo';

/** Clouds drift eastward relative to the ground (rad/s) — they keep moving even when the globe settles. */
const CLOUD_DRIFT = 0.014;
/** Auto-rotation speed (rad/s) — roughly one turn every 80 s. */
const AUTO_SPIN = 0.09;
import { PinMarkers } from './Pins';

export interface GlobeProps {
  quality: 'high' | 'low';
  reducedMotion: boolean;
  rtl: boolean;
  /** Poster mode: centred globe, no pins/arcs/interaction (used to render the static LCP image). */
  poster?: boolean;
}

const START = rotationForLatLon(18, 42);
const TARGET = rotationForLatLon(saudiFocus.lat, saudiFocus.lon);

/** Interaction state shared between pointer handlers and the render loop. */
const control = {
  spin: START.spin,
  tilt: START.tilt,
  velSpin: 0,
  velTilt: 0,
  zoom: 1,
  dragging: false,
  lastInteraction: -10,
};

/** Sharper maps swapped in once the globe is showing: phones 1K → 2K, desktops 2K → 4K (all five maps). */
const UPGRADE_SIZE = { low: '2k', high: '4k' } as const;

function canUpgradeTextures(quality: 'high' | 'low', maxTextureSize: number) {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? '')) return false;
  return maxTextureSize >= (quality === 'high' ? 4096 : 2048);
}

function useEarthMaterial(quality: 'high' | 'low', poster: boolean) {
  const size = quality === 'high' ? '2k' : '1k';
  const [day, bump, specular, night, clouds] = useTexture([
    assetUrl(`textures/earth-day-${size}.webp`),
    assetUrl(`textures/earth-bump-${size}.webp`),
    assetUrl(`textures/earth-specular-${size}.webp`),
    assetUrl(`textures/earth-night-${size}.webp`),
    assetUrl(`textures/earth-clouds-${size}.webp`),
  ]) as Texture[];
  const { gl, invalidate } = useThree();

  const earth = useMemo(() => {
    day.colorSpace = SRGBColorSpace;
    night.colorSpace = SRGBColorSpace;
    const aniso = Math.min(quality === 'high' ? 8 : 2, gl.capabilities.getMaxAnisotropy());
    [day, bump, specular, night, clouds].forEach((t) => (t.anisotropy = aniso));

    const mat = new MeshPhongMaterial({
      map: day,
      bumpMap: bump,
      bumpScale: quality === 'high' ? 4 : 2.5,
      specularMap: specular,
      specular: new Color('#8da2c8'),
      shininess: 26,
    });
    // Shared with the cloud layer so the shadows follow the drifting clouds
    const cloudOffset = { value: 0 };
    const uNight = { value: night };
    const uClouds = { value: clouds };
    mat.userData.cloudOffset = cloudOffset;
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uNight = uNight;
      shader.uniforms.uClouds = uClouds;
      shader.uniforms.uCloudOffset = cloudOffset;
      shader.uniforms.uRimCool = { value: new Color('#3d74e6') };
      shader.uniforms.uRimWarm = { value: new Color('#ffb066') };
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform sampler2D uNight;\nuniform sampler2D uClouds;\nuniform float uCloudOffset;\nuniform vec3 uRimCool;\nuniform vec3 uRimWarm;',
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          // deeper, richer oceans
          float water = texture2D(specularMap, vSpecularMapUv).r;
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.52, 0.66, 1.0), water * 0.6);
          // soft shadows of the cloud layer (sampled slightly offset, as if cast by the sun)
          float cloudShadow = texture2D(uClouds, vec2(vMapUv.x - uCloudOffset + 0.0035, vMapUv.y + 0.002)).r;
          diffuseColor.rgb *= 1.0 - cloudShadow * 0.38;`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          #if NUM_DIR_LIGHTS > 0
            float sunNdotL = dot(normal, directionalLights[0].direction);
            vec3 nightLights = texture2D(uNight, vMapUv).rgb;
            totalEmissiveRadiance += nightLights * vec3(1.0, 0.82, 0.55) * smoothstep(0.05, -0.3, sunNdotL) * 1.6;
          #endif`,
        )
        .replace(
          '#include <opaque_fragment>',
          `#if NUM_DIR_LIGHTS > 0
            // atmospheric rim inside the disc: warm on the sunlit limb, faint blue elsewhere
            float sunAmt = smoothstep(-0.15, 0.85, dot(normal, directionalLights[0].direction));
            float fres = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
            outgoingLight += mix(uRimCool * 0.35, uRimWarm, sunAmt) * fres * (0.25 + 0.95 * sunAmt);
          #endif
          #include <opaque_fragment>`,
        );
    };
    const cloudMaterial = new MeshPhongMaterial({
      color: '#ffffff',
      alphaMap: clouds,
      transparent: true,
      depthWrite: false,
      opacity: 0.95,
      shininess: 4,
      specular: new Color('#222222'),
    });
    return { material: mat, cloudMaterial, cloudOffset, uNight, uClouds, aniso };
  }, [day, bump, specular, night, clouds, gl, quality]);

  // Progressive sharpening: load the higher-resolution day, night and cloud maps
  // when the browser is idle, then swap them in without a visible change of state.
  useEffect(() => {
    if (poster || !canUpgradeTextures(quality, gl.capabilities.maxTextureSize)) return;
    const size = UPGRADE_SIZE[quality];
    let cancelled = false;
    let loaded: Texture[] = [];
    const start = () => {
      const loader = new TextureLoader();
      Promise.all(['day', 'night', 'clouds', 'bump', 'specular'].map((n) => loader.loadAsync(assetUrl(`textures/earth-${n}-${size}.webp`))))
        .then(([hiDay, hiNight, hiClouds, hiBump, hiSpecular]) => {
          loaded = [hiDay, hiNight, hiClouds, hiBump, hiSpecular];
          if (cancelled) return loaded.forEach((t) => t.dispose());
          hiDay.colorSpace = SRGBColorSpace;
          hiNight.colorSpace = SRGBColorSpace;
          loaded.forEach((t) => {
            t.anisotropy = earth.aniso;
            gl.initTexture(t);
          });
          earth.material.map = hiDay;
          earth.material.bumpMap = hiBump;
          earth.material.specularMap = hiSpecular;
          earth.uNight.value = hiNight;
          earth.uClouds.value = hiClouds;
          earth.cloudMaterial.alphaMap = hiClouds;
          invalidate();
        })
        .catch(() => {
          /* keep the base textures */
        });
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const timer = window.setTimeout(() => (w.requestIdleCallback ? w.requestIdleCallback(start, { timeout: 3000 }) : start()), 1500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      earth.material.map = day;
      earth.material.bumpMap = bump;
      earth.material.specularMap = specular;
      earth.uNight.value = night;
      earth.uClouds.value = clouds;
      earth.cloudMaterial.alphaMap = clouds;
      loaded.forEach((t) => t.dispose());
    };
  }, [earth, poster, quality, gl, invalidate, day, night, clouds, bump, specular]);

  return earth;
}

export function Globe({ quality, reducedMotion, rtl, poster }: GlobeProps) {
  const position = useRef<Group>(null);
  const tiltGroup = useRef<Group>(null);
  const spinGroup = useRef<Group>(null);
  const { material, cloudMaterial, cloudOffset } = useEarthMaterial(quality, !!poster);
  const cloudLayer = useRef<Mesh>(null);
  const { camera, size, gl, invalidate } = useThree();
  const frames = useRef(0);

  // ── Pointer / touch / wheel controls on the canvas element ──
  useEffect(() => {
    if (poster) return;
    const el = gl.domElement;
    const pointers = new Map<number, { x: number; y: number }>();
    let pinchStart = 0;
    let zoomStart = 1;
    let lastT = 0;

    const onDown = (e: PointerEvent) => {
      if (heroState.progress > 0.5) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinchStart = Math.hypot(a.x - b.x, a.y - b.y);
        zoomStart = control.zoom;
      }
      control.dragging = true;
      control.velSpin = control.velTilt = 0;
      lastT = performance.now();
      el.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      const now = performance.now();
      const dtMs = Math.max(1, now - lastT);
      lastT = now;
      if (pointers.size === 2) {
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const [a, b] = [...pointers.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchStart > 0) control.zoom = Math.min(1.7, Math.max(0.7, zoomStart * (dist / pinchStart)));
        return;
      }
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const k = 2.6 / Math.max(320, el.clientHeight) / control.zoom;
      control.spin += dx * k * Math.PI;
      control.tilt = Math.min(1.1, Math.max(-0.5, control.tilt + dy * k * Math.PI * 0.6));
      control.velSpin = ((dx * k * Math.PI) / dtMs) * 1000;
      control.velTilt = ((dy * k * Math.PI * 0.6) / dtMs) * 1000;
      control.lastInteraction = performance.now() / 1000;
    };
    const onUp = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinchStart = 0;
      if (pointers.size === 0) {
        control.dragging = false;
        control.lastInteraction = performance.now() / 1000;
      }
    };
    // Trackpad pinch (ctrlKey) or Ctrl/⌘ + wheel zooms the globe; plain wheel scrolls the page.
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey) || heroState.progress > 0.3) return;
      e.preventDefault();
      control.zoom = Math.min(1.7, Math.max(0.7, control.zoom * Math.exp(-e.deltaY * 0.004)));
      control.lastInteraction = performance.now() / 1000;
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('wheel', onWheel);
    };
  }, [gl, poster]);

  useEffect(() => {
    if (poster) {
      control.spin = START.spin;
      control.tilt = START.tilt;
    }
  }, [poster]);

  useFrame((_state, dt) => {
    dt = Math.min(dt, 0.05);
    const base = globeLayout(size.width, size.height, rtl);
    const layout = poster ? { ...base, distance: distanceForDiameter(POSTER_GLOBE_FRACTION) } : base;
    const persp = camera as PerspectiveCamera;
    if (persp.fov !== GLOBE_FOV || Math.abs(persp.position.z - layout.distance) > 1e-4) {
      persp.fov = GLOBE_FOV;
      persp.position.set(0, 0, layout.distance);
      persp.updateProjectionMatrix();
    }

    const p = poster ? 0 : heroState.progress;
    const fly = smoothstep(0.02, 0.5, p); // camera flies to Saudi Arabia
    const shrink = smoothstep(0.45, 0.95, p); // globe shrinks into the corner

    // Auto-rotation & inertia
    const idle = performance.now() / 1000 - control.lastInteraction > 2.5;
    if (!control.dragging && !poster) {
      control.spin += control.velSpin * dt;
      control.tilt = Math.min(1.1, Math.max(-0.5, control.tilt + control.velTilt * dt));
      control.velSpin *= Math.exp(-dt * 2.8);
      control.velTilt *= Math.exp(-dt * 2.8);
      if (!reducedMotion && idle && p < 0.02) control.spin += dt * AUTO_SPIN;
      // ease tilt back toward a pleasant default when idle
      if (idle) control.tilt = lerp(control.tilt, START.tilt, damp(0.6, dt));
    }

    // Clouds keep drifting (also while the globe settles on Saudi Arabia)
    if (cloudLayer.current && !reducedMotion && !poster) {
      cloudLayer.current.rotation.y += dt * CLOUD_DRIFT;
      cloudOffset.value = cloudLayer.current.rotation.y / (Math.PI * 2);
    }

    // Blend user orientation → Saudi focus as the user scrolls
    const targetSpin = nearestAngle(control.spin, TARGET.spin);
    if (spinGroup.current) spinGroup.current.rotation.y = lerp(control.spin, targetSpin, fly);
    if (tiltGroup.current) tiltGroup.current.rotation.x = lerp(control.tilt, TARGET.tilt, fly);

    // Screen placement: start → centre (zoomed toward KSA) → small in the corner
    const centreX = poster ? 0.5 : lerp(lerp(layout.cx, 0.5, fly * (layout.isMobile ? 0 : 0.6)), rtl ? 0.1 : 0.9, shrink);
    const centreY = poster ? 0.5 : lerp(lerp(layout.cy, layout.isMobile ? 0.4 : 0.5, fly), layout.isMobile ? 0.13 : 0.2, shrink);
    const zoomFly = 1 + fly * (layout.isMobile ? 0.35 : 0.28);
    const scale = (poster ? 1 : control.zoom) * zoomFly * lerp(1, layout.isMobile ? 0.3 : 0.24, shrink);

    const halfH = layout.distance * Math.tan(((GLOBE_FOV / 2) * Math.PI) / 180);
    const halfW = halfH * (size.width / size.height);
    if (position.current) {
      position.current.position.set((centreX * 2 - 1) * halfW, (1 - centreY * 2) * halfH, 0);
      const s = lerp(position.current.scale.x, scale, poster ? 1 : damp(10, dt));
      position.current.scale.setScalar(s);
    }

    // Report readiness after the first couple of rendered frames
    if (frames.current < 3) {
      frames.current++;
      if (frames.current === 3) markGlobeReady();
    }
    if (poster) invalidate();
  });

  return (
    <group ref={position}>
      <group ref={tiltGroup}>
        <group ref={spinGroup}>
          <mesh material={material}>
            <sphereGeometry args={[1, quality === 'high' ? 128 : 64, quality === 'high' ? 96 : 48]} />
          </mesh>
          <mesh ref={cloudLayer} material={cloudMaterial} scale={1.012} renderOrder={1}>
            <sphereGeometry args={[1, quality === 'high' ? 96 : 48, quality === 'high' ? 72 : 36]} />
          </mesh>
          {!poster && <PinMarkers animate={!reducedMotion} />}
          {!poster && !reducedMotion && <FlightArcs />}
        </group>
      </group>
      {/* tight bright rim + wide warm haze on the sunlit side */}
      <Atmosphere scale={1.05} power={1.6} intensity={1.3} coolAmount={0.5} warm="#ffd27a" />
      <Atmosphere scale={1.42} power={2.4} intensity={0.62} coolAmount={0.12} warm="#ffbf5e" />
    </group>
  );
}
