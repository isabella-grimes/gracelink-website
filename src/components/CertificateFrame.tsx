import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useState, type PointerEvent } from 'react';
import { site } from '../data/site';
import { useLang } from '../i18n';
import { firstAsset, rasterCandidates } from '../lib/assets';
import { useFinePointer, useReducedMotion } from '../lib/media';
import { Icon } from './Icon';
import { Lightbox } from './Lightbox';
import { Logo } from './Logo';

export type Accreditation = (typeof site.iata)[number];

const certificateMeta = (a: Accreditation) => firstAsset(...rasterCandidates(a.certificate));

function certificateAlt(a: Accreditation, lang: 'en' | 'ar') {
  return lang === 'ar'
    ? `شهادة اعتماد IATA (${a.type.ar}) لشركة غريس لينك المحدودة، جدة — رمز IATA \u200f${a.code}، صالحة لعام ${a.validity}`
    : `IATA Certificate of Accreditation (${a.type.en}) for Gracelink Company LTD, Jeddah — IATA code ${a.code}, valid ${a.validity}`;
}

function CertificateImage({ a, large = false }: { a: Accreditation; large?: boolean }) {
  const { t, l, lang } = useLang();
  const meta = certificateMeta(a);
  const [failed, setFailed] = useState(false);
  if (!meta || failed) {
    // No scan: show the accreditation details instead of an empty frame.
    return (
      <div className="flex aspect-[1.414/1] w-full flex-col items-center justify-center gap-3 bg-[linear-gradient(135deg,#fbf7ea,#f1e7c8)] p-6 text-center text-brand-navy sm:gap-4 sm:p-8">
        <Logo src="certificates/iata-logo.svg" name="IATA" height={large ? 72 : 52} tone="dark" color="#1B2A6B" />
        <p className="text-xs font-semibold uppercase tracking-[0.18em] opacity-70">IATA {l(a.type)}</p>
        <p className="font-display text-lg font-bold sm:text-xl">{l(site.iataHolder)}</p>
        <div className="h-px w-24 bg-[#b8860b]/60" />
        <p className="text-xs font-semibold uppercase tracking-[0.14em] opacity-70">{t('iata.codeLabel')}</p>
        <p dir="ltr" className="font-display text-2xl font-extrabold tabular-nums tracking-[0.12em] sm:text-3xl">{a.code}</p>
      </div>
    );
  }
  return (
    <img
      src={meta.url}
      width={meta.width}
      height={meta.height}
      alt={certificateAlt(a, lang)}
      loading={large ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={`h-auto w-full select-none ${large ? 'max-h-[80vh] w-auto rounded-lg shadow-2xl' : ''}`}
      draggable={false}
    />
  );
}

/** An IATA certificate in a gilded frame that tilts with the cursor; opens a zoomable lightbox. */
export function CertificateFrame({ a }: { a: Accreditation }) {
  const { t, l } = useLang();
  const [open, setOpen] = useState(false);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [9, -9]), { stiffness: 160, damping: 18 });
  const ry = useSpring(useTransform(px, [0, 1], [-12, 12]), { stiffness: 160, damping: 18 });
  const glare = useTransform([px, py], ([x, y]: number[]) => `radial-gradient(600px circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,.35), transparent 40%)`);
  const tiltOn = fine && !reduced;
  const hasScan = !!certificateMeta(a);

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!tiltOn) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };

  return (
    <>
      <div className="[perspective:1400px]">
        <motion.button
          type="button"
          onClick={() => hasScan && setOpen(true)}
          onPointerMove={onMove}
          onPointerLeave={() => {
            px.set(0.5);
            py.set(0.5);
          }}
          aria-label={hasScan ? `${t('iata.view')}: IATA ${l(a.type)} ${a.code}` : `IATA ${l(a.type)} ${a.code}`}
          aria-haspopup={hasScan ? 'dialog' : undefined}
          style={tiltOn ? { rotateX: rx, rotateY: ry } : undefined}
          className={`group relative block w-full rounded-[22px] bg-[linear-gradient(135deg,#8a6508,#f3d27a_25%,#b8860b_50%,#f7e09a_75%,#8a6508)] p-[10px] text-start shadow-[0_30px_80px_-20px_rgba(11,20,56,.55)] ${hasScan ? '' : 'cursor-default'}`}
        >
          <div className="relative rounded-[14px] bg-[#0b1438] p-2 sm:p-3">
            <div className="overflow-hidden rounded-[10px] ring-1 ring-black/10">
              <CertificateImage a={a} />
            </div>
          </div>
          {tiltOn && <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[22px] mix-blend-overlay" style={{ background: glare }} />}
          {hasScan && (
            <span className="absolute bottom-4 end-4 inline-flex items-center gap-2 rounded-full bg-brand-navy/90 px-4 py-2 text-sm font-semibold text-white opacity-90 shadow-lg backdrop-blur transition-opacity group-hover:opacity-100">
              <Icon name="zoom-in" size={16} /> {t('iata.view')}
            </span>
          )}
        </motion.button>
      </div>
      {hasScan && (
        <Lightbox open={open} onClose={() => setOpen(false)} label={`${t('iata.lightboxLabel')} — ${l(a.type)}`}>
          <div className="w-full max-w-4xl">
            <CertificateImage a={a} large />
          </div>
        </Lightbox>
      )}
    </>
  );
}

/** Animated gold "Verified" seal (rotating text ring + drawn check). */
export function VerifiedSeal({ label }: { label: string }) {
  const reduced = useReducedMotion();
  const text = `${label.toUpperCase()} · IATA · ${label.toUpperCase()} · IATA · `;
  return (
    <div className="relative h-28 w-28 shrink-0" aria-hidden="true">
      <svg viewBox="0 0 120 120" className={`absolute inset-0 ${reduced ? '' : 'animate-spin-slow'}`}>
        <defs>
          <path id="seal-circle" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" />
        </defs>
        <text fill="#8A6508" className="dark:fill-[#E8BC40]" fontSize="10.5" fontWeight="700" letterSpacing="2.4" fontFamily="Montserrat Variable, sans-serif">
          <textPath href="#seal-circle">{text}</textPath>
        </text>
      </svg>
      <div className="absolute inset-[22px] grid place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#f7e09a,#d4a017_55%,#8a6508)] shadow-glow">
        <svg viewBox="0 0 24 24" className="h-9 w-9" fill="none" stroke="#0b1438" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <motion.path d="m5 12.5 4.5 4.5L19 7.5" {...({ initial: { pathLength: reduced ? 1 : 0 }, whileInView: { pathLength: 1 }, viewport: { once: true }, transition: { duration: 0.8, delay: 0.3 } } as unknown as Record<string, never>)} />
        </svg>
      </div>
    </div>
  );
}
