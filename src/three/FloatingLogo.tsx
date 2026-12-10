import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CanvasTexture, Group, Mesh, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { asset } from '../lib/assets';
import { logoSpin } from '../lib/logoSpin';

interface FloatingLogoProps {
  /** Path relative to /public/assets/ */
  src: string;
  name: string;
  color: string;
  /** Max width / height of the logo plane in world units */
  maxWidth?: number;
  maxHeight?: number;
  /** Returns 0…1 visibility each frame */
  weight: () => number;
  animate: boolean;
  /** Backdrop is dark (Labayak) — light placeholder text */
  onDark?: boolean;
  /** Text for the flip side; without it the logo doesn't flip */
  back?: { eyebrow: string; title: string; tagline?: string };
  /** Follow the shared drag / flip state (src/lib/logoSpin.ts) */
  spin?: boolean;
}

const TEX_W = 1024;

/** Draws the logo (or a monogram placeholder when the file is missing) into a canvas texture. */
async function buildTexture(src: string, name: string, color: string, onDark: boolean): Promise<{ texture: CanvasTexture; aspect: number }> {
  const meta = asset(src, { light: onDark });
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  if (meta) {
    try {
      const img = new Image();
      img.decoding = 'async';
      img.src = meta.url;
      await img.decode();
      const aspect = meta.width && meta.height ? meta.width / meta.height : img.naturalWidth / img.naturalHeight || 1;
      const pad = 48;
      canvas.width = TEX_W;
      canvas.height = Math.round(TEX_W / aspect);
      const w = canvas.width - pad * 2;
      const h = canvas.height - pad * 2;
      ctx.shadowColor = onDark ? 'rgba(255,255,255,0.18)' : 'rgba(11,20,56,0.18)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = onDark ? 0 : 10;
      ctx.drawImage(img, pad, pad, w, h);
      const texture = new CanvasTexture(canvas);
      texture.colorSpace = SRGBColorSpace;
      return { texture, aspect: canvas.width / canvas.height };
    } catch {
      /* fall through to placeholder */
    }
  }

  // Placeholder: monogram ring + company name, no box behind it
  canvas.width = TEX_W;
  canvas.height = 560;
  const isArabic = /[؀-ۿ]/.test(name);
  const font = isArabic ? 'Tajawal, sans-serif' : '"Montserrat Variable", Montserrat, sans-serif';
  const initials = name
    .replace(/[—–-].*$/, '')
    .split(/\s+/)
    .filter((w) => /^[A-Z0-9\u0600-\u06FF]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join('');
  ctx.strokeStyle = color;
  ctx.lineWidth = 14;
  ctx.shadowColor = color;
  ctx.shadowBlur = onDark ? 40 : 18;
  ctx.beginPath();
  ctx.arc(TEX_W / 2, 190, 130, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = onDark ? '#ffffff' : '#1B2A6B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 120px ${font}`;
  ctx.fillText(initials, TEX_W / 2, 196);
  ctx.font = `700 64px ${font}`;
  ctx.fillText(name.replace(/\s[—–-].*$/, ''), TEX_W / 2, 440, TEX_W - 60);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return { texture, aspect: canvas.width / canvas.height };
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** The flip side: eyebrow, company name and tagline, centred on a transparent canvas. */
async function buildBackTexture(back: NonNullable<FloatingLogoProps['back']>, color: string, onDark: boolean): Promise<{ texture: CanvasTexture; aspect: number }> {
  try {
    await document.fonts.ready;
  } catch {
    /* fonts API unavailable — system fallback */
  }
  const isArabic = /[\u0600-\u06FF]/.test(back.title);
  const display = isArabic ? 'Tajawal, sans-serif' : '"Montserrat Variable", Montserrat, sans-serif';
  const body = isArabic ? 'Tajawal, sans-serif' : '"Inter Variable", Inter, sans-serif';
  const ink = onDark ? '#ffffff' : '#0b1438';
  const accent = onDark && color.toLowerCase() === '#1b2a6b' ? '#ffffff' : color;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const maxText = TEX_W - 140;

  ctx.font = `800 96px ${display}`;
  const titleLines = wrapLines(ctx, back.title.replace(/\s+[—–-]\s+/, ' — '), maxText).slice(0, 3);
  ctx.font = `italic 500 56px ${body}`;
  const taglineLines = back.tagline ? wrapLines(ctx, back.tagline, maxText).slice(0, 2) : [];

  const height = 120 + 60 + titleLines.length * 112 + 50 + (taglineLines.length ? 30 + taglineLines.length * 72 : 0) + 90;
  canvas.width = TEX_W;
  canvas.height = height;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  if (isArabic) ctx.direction = 'rtl';
  let y = 150;

  ctx.fillStyle = accent;
  ctx.font = `700 44px ${display}`;
  if (!isArabic && 'letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '8px';
  ctx.fillText(isArabic ? back.eyebrow : back.eyebrow.toUpperCase(), TEX_W / 2, y);
  if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px';
  y += 60;

  ctx.fillStyle = ink;
  ctx.font = `800 96px ${display}`;
  for (const line of titleLines) {
    y += 104;
    ctx.fillText(line, TEX_W / 2, y);
  }
  y += 50;
  ctx.fillStyle = accent;
  ctx.fillRect(TEX_W / 2 - 70, y, 140, 8);

  if (taglineLines.length) {
    y += 30;
    ctx.fillStyle = onDark ? 'rgba(255,255,255,0.82)' : 'rgba(11,20,56,0.75)';
    ctx.font = `italic 500 56px ${body}`;
    for (const line of taglineLines) {
      y += 72;
      ctx.fillText(line, TEX_W / 2, y);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return { texture, aspect: canvas.width / canvas.height };
}

/** A transparent logo floating in 3D with a soft bob; tilt/parallax come from the parent stage. */
export function FloatingLogo({ src, name, color, maxWidth = 2.3, maxHeight = 1.5, weight, animate, onDark = false, back, spin = false }: FloatingLogoProps) {
  const group = useRef<Group>(null);
  const mesh = useRef<Mesh>(null);
  const [tex, setTex] = useState<{ texture: CanvasTexture; aspect: number } | null>(null);
  const material = useMemo(() => new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }), []);
  const backMaterial = useMemo(() => new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }), []);
  const [backTex, setBackTex] = useState<{ texture: CanvasTexture; aspect: number } | null>(null);
  const backKey = back ? `${back.eyebrow}|${back.title}|${back.tagline ?? ''}` : '';

  useEffect(() => {
    if (!back) return;
    let cancelled = false;
    void buildBackTexture(back, color, onDark).then((result) => {
      if (cancelled) return result.texture.dispose();
      setBackTex((prev) => {
        prev?.texture.dispose();
        return result;
      });
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- backKey covers `back`
  }, [backKey, color, onDark]);

  useEffect(() => {
    backMaterial.map = backTex?.texture ?? null;
    backMaterial.needsUpdate = true;
  }, [backTex, backMaterial]);

  useEffect(
    () => () => {
      material.dispose();
      backMaterial.dispose();
    },
    [material, backMaterial],
  );

  useEffect(() => {
    let cancelled = false;
    void buildTexture(src, name, color, onDark).then((result) => {
      if (cancelled) return result.texture.dispose();
      setTex((prev) => {
        prev?.texture.dispose();
        return result;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [src, name, color, onDark]);

  useEffect(() => {
    material.map = tex?.texture ?? null;
    material.needsUpdate = true;
  }, [tex, material]);

  const [w, h] = useMemo(() => {
    const aspect = tex?.aspect ?? 2;
    let width = maxWidth;
    let height = width / aspect;
    if (height > maxHeight) {
      height = maxHeight;
      width = height * aspect;
    }
    return [width, height];
  }, [tex, maxWidth, maxHeight]);

  // The back is a text card: a bit wider than narrow emblems, never taller than the stage allows
  const [bw, bh] = useMemo(() => {
    const aspect = backTex?.aspect ?? 2;
    let width = Math.max(2.2, Math.min(maxWidth + 0.2, 2.6));
    let height = width / aspect;
    if (height > maxHeight + 0.3) {
      height = maxHeight + 0.3;
      width = height * aspect;
    }
    return [width, height];
  }, [backTex, maxWidth, maxHeight]);

  useFrame(({ clock }) => {
    const wgt = weight();
    material.opacity = tex ? wgt : 0;
    backMaterial.opacity = backTex ? wgt : 0;
    if (group.current) {
      group.current.visible = wgt > 0.01;
      group.current.rotation.y = spin && back ? logoSpin.angle + logoSpin.hoverCur : 0;
      group.current.position.y = animate ? Math.sin(clock.elapsedTime * 1.1) * 0.06 : 0;
      group.current.rotation.z = animate ? Math.sin(clock.elapsedTime * 0.7) * 0.015 : 0;
    }
  });

  return (
    <group ref={group}>
      <mesh ref={mesh} material={material}>
        <planeGeometry args={[w, h]} />
      </mesh>
      {back && (
        // Facing backwards; single-sided planes, so only the face turned to the camera shows
        <mesh material={backMaterial} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[bw, bh]} />
        </mesh>
      )}
    </group>
  );
}
