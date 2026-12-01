import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef, useState } from 'react';
import { AdditiveBlending, Color, DoubleSide, Mesh, MeshBasicMaterial, Object3D, Quaternion, Vector3 } from 'three';
import { companies } from '../data/companies';
import { locations, type GlobeLocation } from '../data/locations';
import { useLang } from '../i18n';
import { heroState } from '../lib/heroState';
import { latLonToVector3 } from './geo';

/** DOM buttons registered by <PinOverlay>, positioned every frame by <PinMarkers>. */
const pinButtons = new Map<string, HTMLElement>();

const COLORS: Record<GlobeLocation['kind'], string> = {
  hq: '#F5C542',
  saudi: '#8FB6FF',
  market: '#FFE3A0',
};

/** Glowing 3D markers (core dot + pulsing halo; HQ also gets a light beam). */
export function PinMarkers({ animate = true }: { animate?: boolean }) {
  const anchors = useRef<(Object3D | null)[]>([]);
  const halos = useRef<(Mesh | null)[]>([]);
  const { camera, size } = useThree();

  const pins = useMemo(
    () =>
      locations.map((loc, i) => {
        const pos = latLonToVector3(loc.lat, loc.lon, 1.002);
        const q = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), pos.clone().normalize());
        return { loc, pos, q, phase: i * 0.7 };
      }),
    [],
  );

  const materials = useMemo(
    () =>
      pins.map(({ loc }) => ({
        core: new MeshBasicMaterial({ color: new Color(COLORS[loc.kind]).multiplyScalar(1.4), toneMapped: false }),
        halo: new MeshBasicMaterial({ color: COLORS[loc.kind], transparent: true, opacity: 0.6, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, toneMapped: false }),
      })),
    [pins],
  );
  const beamMaterial = useMemo(
    () => new MeshBasicMaterial({ color: '#F5C542', transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false, toneMapped: false }),
    [],
  );

  const tmp = useMemo(() => ({ world: new Vector3(), center: new Vector3(), normal: new Vector3(), toCam: new Vector3(), ndc: new Vector3() }), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const progress = heroState.progress;
    const overlayFade = 1 - Math.min(1, Math.max(0, (progress - 0.25) / 0.15));

    pins.forEach((pin, i) => {
      const halo = halos.current[i];
      if (halo) {
        const k = animate ? ((t * 0.6 + pin.phase) % 1) : 0.4;
        halo.scale.setScalar(1 + k * 2.2);
        materials[i].halo.opacity = 0.65 * (1 - k);
      }

      const anchor = anchors.current[i];
      const el = pinButtons.get(pin.loc.id);
      if (!anchor || !el) return;
      anchor.getWorldPosition(tmp.world);
      anchor.parent?.parent?.getWorldPosition(tmp.center);
      tmp.normal.copy(tmp.world).sub(tmp.center).normalize();
      tmp.toCam.copy(camera.position).sub(tmp.world).normalize();
      const facing = tmp.normal.dot(tmp.toCam);
      tmp.ndc.copy(tmp.world).project(camera);
      const x = ((tmp.ndc.x + 1) / 2) * size.width;
      const y = ((1 - tmp.ndc.y) / 2) * size.height;
      const visible = facing > 0.18 && overlayFade > 0.05;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      el.style.opacity = visible ? String(Math.min(1, (facing - 0.18) * 5) * overlayFade) : '0';
      el.style.visibility = visible ? 'visible' : 'hidden';
      el.dataset.below = y < 190 ? '1' : '0';
    });
  });

  return (
    <group>
      {pins.map((pin, i) => {
        const r = pin.loc.kind === 'hq' ? 0.016 : pin.loc.kind === 'saudi' ? 0.011 : 0.012;
        return (
          <group key={pin.loc.id} position={pin.pos} quaternion={pin.q}>
            <object3D ref={(el) => void (anchors.current[i] = el)} />
            <mesh material={materials[i].core}>
              <sphereGeometry args={[r, 12, 12]} />
            </mesh>
            <mesh ref={(el) => void (halos.current[i] = el)} material={materials[i].halo}>
              <ringGeometry args={[r * 1.2, r * 1.8, 32]} />
            </mesh>
            {pin.loc.kind === 'hq' && (
              <mesh material={beamMaterial} position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.002, 0.006, 0.12, 8, 1, true]} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

/** Accessible, focusable DOM layer for the pins (tooltips with services). */
export function PinOverlay() {
  const { t, l } = useLang();
  const [active, setActive] = useState<string | null>(null);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" role="group" aria-label={t('hero.globeLabel')}>
      {locations.map((loc) => {
        const isActive = active === loc.id;
        const services = loc.services.map((id) => companies.find((c) => c.id === id)!).filter(Boolean);
        return (
          <div
            key={loc.id}
            ref={(el) => {
              if (el) pinButtons.set(loc.id, el);
              else pinButtons.delete(loc.id);
            }}
            className="group absolute left-0 top-0"
            style={{ opacity: 0, visibility: 'hidden', zIndex: isActive ? 20 : 1 }}
          >
            <button
              type="button"
              className="pointer-events-auto absolute -left-4 -top-4 grid h-8 w-8 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
              aria-label={`${l(loc.name)} — ${l(loc.detail)}. ${t('hero.servicesHere')}: ${services.map((c) => l(c.name)).join(', ')}`}
              aria-expanded={isActive}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(loc.id)}
              onPointerLeave={(e) => e.pointerType === 'mouse' && setActive((a) => (a === loc.id ? null : a))}
              onFocus={() => setActive(loc.id)}
              onBlur={() => setActive((a) => (a === loc.id ? null : a))}
              onClick={() => setActive((a) => (a === loc.id ? null : loc.id))}
            >
              <span className="sr-only">{l(loc.name)}</span>
            </button>
            {isActive && (
              <div
                role="tooltip"
                className="glass pointer-events-none absolute bottom-6 left-0 w-60 -translate-x-1/2 group-data-[below=1]:bottom-auto group-data-[below=1]:top-6 rounded-2xl p-4 text-start text-white shadow-2xl"
                dir="auto"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-gold">{l(loc.detail)}</p>
                <p className="mt-1 font-display text-lg font-bold">{l(loc.name)}</p>
                <p className="mt-2 text-xs text-white/70">{t('hero.servicesHere')}</p>
                <ul className="mt-1.5 flex flex-wrap gap-1.5">
                  {services.map((c) => (
                    <li key={c.id} className="rounded-full px-2 py-0.5 text-[11px] font-medium" style={{ background: `${c.color}33`, color: '#fff', border: `1px solid ${c.color}88` }}>
                      {l(c.short)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
