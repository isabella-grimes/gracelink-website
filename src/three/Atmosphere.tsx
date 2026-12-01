import { useMemo } from 'react';
import { AdditiveBlending, BackSide, Color, ShaderMaterial } from 'three';
import { GLOBE_RADIUS } from './geo';

/** Soft fresnel glow around the planet (back-face shell, additive). */
export function Atmosphere({ color = '#5e9bff', intensity = 0.75, scale = 1.18 }: { color?: string; intensity?: number; scale?: number }) {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: { uColor: { value: new Color(color) }, uIntensity: { value: intensity } },
        vertexShader: /* glsl */ `
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vViewDir = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          uniform float uIntensity;
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            // Back faces: rim is 0 at the shell's outer edge and grows (negative) toward
            // the planet's limb, so the glow is brightest at the limb and fades to nothing.
            float rim = dot(vNormal, vViewDir);
            float glow = pow(smoothstep(0.0, -0.6, rim), 3.5) * uIntensity;
            gl_FragColor = vec4(uColor * glow, glow);
          }`,
        side: BackSide,
        blending: AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    [color, intensity],
  );

  return (
    <mesh scale={GLOBE_RADIUS * scale} material={material} renderOrder={-1}>
      <sphereGeometry args={[1, 64, 64]} />
    </mesh>
  );
}
