import { Line } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { CatmullRomCurve3, DoubleSide, Matrix4, Mesh, MeshBasicMaterial, Shape, ShapeGeometry, Vector3 } from 'three';
import type { Line2 } from 'three-stdlib';
import { flightArcs, locations } from '../data/locations';
import { arcPoints, latLonToVector3 } from './geo';

const GOLD = '#E8B83A';

/** Flat airplane silhouette lying in the XZ plane, nose pointing +Z. */
function makePlaneGeometry() {
  const s = new Shape();
  const half: [number, number][] = [
    [0, 1],
    [0.09, 0.78],
    [0.1, 0.35],
    [0.95, -0.05],
    [0.95, -0.2],
    [0.1, 0.02],
    [0.07, -0.58],
    [0.36, -0.82],
    [0.36, -0.94],
    [0, -0.84],
  ];
  s.moveTo(0, 1);
  half.forEach(([x, y]) => s.lineTo(x, y));
  [...half].reverse().forEach(([x, y]) => s.lineTo(-x, y));
  const g = new ShapeGeometry(s);
  g.rotateX(Math.PI / 2);
  return g;
}

interface ArcData {
  points: Vector3[];
  curve: CatmullRomCurve3;
  offset: number;
  speed: number;
}

export function FlightArcs() {
  const lineRefs = useRef<(Line2 | null)[]>([]);
  const planeRefs = useRef<(Mesh | null)[]>([]);

  const arcs = useMemo<ArcData[]>(() => {
    const byId = Object.fromEntries(locations.map((l) => [l.id, l]));
    return flightArcs
      .map(([fromId, toId], i) => {
        const from = byId[fromId];
        const to = byId[toId];
        if (!from || !to) return null;
        const points = arcPoints(latLonToVector3(from.lat, from.lon), latLonToVector3(to.lat, to.lon), 72);
        return { points, curve: new CatmullRomCurve3(points), offset: (i * 0.37) % 1, speed: 0.07 + (i % 3) * 0.012 };
      })
      .filter(Boolean) as ArcData[];
  }, []);

  const planeGeometry = useMemo(makePlaneGeometry, []);
  const planeMaterials = useMemo(
    () => arcs.map(() => new MeshBasicMaterial({ color: '#FFE7A3', side: DoubleSide, transparent: true, depthWrite: false })),
    [arcs],
  );

  const tmp = useMemo(
    () => ({ pos: new Vector3(), tan: new Vector3(), up: new Vector3(), right: new Vector3(), fwd: new Vector3(), m: new Matrix4() }),
    [],
  );

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    lineRefs.current.forEach((line) => {
      if (line) line.material.dashOffset -= dt * 0.09;
    });
    arcs.forEach((arc, i) => {
      const mesh = planeRefs.current[i];
      if (!mesh) return;
      const u = (t * arc.speed + arc.offset) % 1;
      arc.curve.getPointAt(u, tmp.pos);
      arc.curve.getTangentAt(u, tmp.tan).normalize();
      tmp.up.copy(tmp.pos).normalize();
      tmp.right.crossVectors(tmp.up, tmp.tan).normalize();
      tmp.fwd.crossVectors(tmp.right, tmp.up).normalize();
      tmp.m.makeBasis(tmp.right, tmp.up, tmp.fwd);
      mesh.position.copy(tmp.pos);
      mesh.quaternion.setFromRotationMatrix(tmp.m);
      // fade in after take-off, out before landing
      planeMaterials[i].opacity = Math.min(1, u * 8, (1 - u) * 8);
    });
  });

  return (
    <group>
      {arcs.map((arc, i) => (
        <Line
          key={`arc-${i}`}
          ref={(el) => {
            lineRefs.current[i] = el as unknown as Line2 | null;
          }}
          points={arc.points}
          color={GOLD}
          lineWidth={1.4}
          dashed
          dashSize={0.035}
          gapSize={0.022}
          transparent
          opacity={0.85}
          depthWrite={false}
        />
      ))}
      {arcs.map((_, i) => (
        <mesh
          key={`plane-${i}`}
          ref={(el) => {
            planeRefs.current[i] = el;
          }}
          geometry={planeGeometry}
          material={planeMaterials[i]}
          scale={0.028}
        />
      ))}
    </group>
  );
}
