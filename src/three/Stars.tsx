import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial } from 'three';

/** Twinkling star field on a distant shell. */
export function Stars({ count = 1600, animate = true }: { count?: number; animate?: boolean }) {
  const ref = useRef<Points>(null);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const tints = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = 40 + Math.random() * 50;
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      positions.set([r * s * Math.cos(th), r * u, r * s * Math.sin(th)], i * 3);
      sizes[i] = Math.random() < 0.06 ? 2.6 + Math.random() * 1.6 : 0.8 + Math.random() * 1.4;
      phases[i] = Math.random() * Math.PI * 2;
      tints[i] = Math.random();
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new BufferAttribute(phases, 1));
    geo.setAttribute('aTint', new BufferAttribute(tints, 1));
    const mat = new ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) } },
      vertexShader: /* glsl */ `
        attribute float aSize; attribute float aPhase; attribute float aTint;
        uniform float uTime; uniform float uPixelRatio;
        varying float vAlpha; varying float vTint;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aSize * uPixelRatio * 1.6;
          vAlpha = 0.55 + 0.45 * sin(uTime * 1.3 + aPhase);
          vTint = aTint;
        }`,
      fragmentShader: /* glsl */ `
        varying float vAlpha; varying float vTint;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d);
          vec3 col = mix(vec3(0.75, 0.83, 1.0), vec3(1.0, 0.9, 0.7), step(0.85, vTint));
          gl_FragColor = vec4(col, a * vAlpha);
        }`,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    return { geometry: geo, material: mat };
  }, [count]);

  useFrame((_, dt) => {
    if (!animate) return;
    material.uniforms.uTime.value += dt;
    if (ref.current) ref.current.rotation.y += dt * 0.004;
  });

  return <points ref={ref} geometry={geometry} material={material} frustumCulled={false} />;
}
