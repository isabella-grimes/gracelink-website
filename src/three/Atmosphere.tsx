import { useMemo } from 'react';
import { AdditiveBlending, BackSide, Color, ShaderMaterial, type Vector3 } from 'three';
import { GLOBE_RADIUS, SUN_DIRECTION } from './geo';

interface AtmosphereProps {
  /** Shell radius relative to the planet */
  scale?: number;
  /** Sunlit (forward-scattering) colour */
  warm?: string;
  /** Colour of the thin rim on the night side */
  cool?: string;
  /** How much of the cool rim shows on the night side (0–1) */
  coolAmount?: number;
  intensity?: number;
  /** Higher = tighter to the planet's edge */
  power?: number;
  sun?: Vector3;
}

/**
 * Sun-aware atmosphere: a back-face shell whose glow is brightest at the planet's
 * limb and fades to nothing at the shell edge, warm gold where the limb faces the
 * sun, a faint blue line elsewhere.
 */
export function Atmosphere({ scale = 1.18, warm = '#ffb35c', cool = '#4f8dff', coolAmount = 0.35, intensity = 1, power = 3, sun = SUN_DIRECTION }: AtmosphereProps) {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uSun: { value: sun.clone().normalize() },
          uWarm: { value: new Color(warm) },
          uCool: { value: new Color(cool) },
          uCoolAmt: { value: coolAmount },
          uIntensity: { value: intensity },
          uPower: { value: power },
          // rim value (on the back faces) at which the line of sight grazes the planet
          uLimb: { value: -Math.sqrt(1 - 1 / (scale * scale)) },
        },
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
          uniform vec3 uSun;
          uniform vec3 uWarm;
          uniform vec3 uCool;
          uniform float uCoolAmt;
          uniform float uIntensity;
          uniform float uPower;
          uniform float uLimb;
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            float rim = dot(vNormal, vViewDir);
            float glow = pow(smoothstep(0.0, uLimb, rim), uPower);
            float lit = smoothstep(-0.3, 0.75, dot(vNormal, uSun));
            vec3 col = mix(uCool * uCoolAmt, uWarm, lit);
            float a = glow * uIntensity * (uCoolAmt * 0.45 + lit);
            gl_FragColor = vec4(col * a, a);
          }`,
        side: BackSide,
        blending: AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    [sun, warm, cool, coolAmount, intensity, power, scale],
  );

  return (
    <mesh scale={GLOBE_RADIUS * scale} material={material} renderOrder={-1}>
      <sphereGeometry args={[1, 64, 64]} />
    </mesh>
  );
}
