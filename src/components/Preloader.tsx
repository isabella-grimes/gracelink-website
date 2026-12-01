import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useLang } from '../i18n';
import { onGlobeReady } from '../lib/heroState';
import { prefersReducedMotion } from '../lib/media';
import { readSession, writeSession } from '../lib/storage';

const MAX_MS = 2500;
const MIN_MS = 1100;

/** Stylised GraceLink "G" — city skyline, road, globe and circuit lines — drawn as strokes. */
export function GMark({ draw = true, className = '' }: { draw?: boolean; className?: string }) {
  // (cast: framer-motion's SVG typings reject `pathLength` targets even though they work)
  const d = (delay: number, duration = 1.1) =>
    (draw
      ? { initial: { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1 }, transition: { duration, delay, ease: [0.65, 0, 0.35, 1] } }
      : {}) as Record<string, never>;
  return (
    <svg viewBox="0 0 120 120" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {/* G */}
      <motion.path {...d(0, 1.2)} d="M90 36a38 38 0 1 0 8 30H62" stroke="#D4A017" strokeWidth="7" />
      {/* globe meridians inside the G */}
      <motion.path {...d(0.35)} d="M60 22c-12 12-12 64 0 76M60 22c12 12 12 64 0 76M24 60h28" stroke="#1E5BD8" strokeWidth="2" opacity=".9" />
      {/* skyline */}
      <motion.path {...d(0.6, 0.9)} d="M36 80V66h7v14M45 80V56h8v24M55 80V62h6v18" stroke="#ffffff" strokeWidth="2.2" />
      {/* road */}
      <motion.path {...d(0.8, 0.9)} d="M30 88c14-6 34-6 52 2" stroke="#ffffff" strokeWidth="2" strokeDasharray="4 5" />
      {/* circuit lines */}
      <motion.path {...d(0.95, 0.7)} d="M98 66h10M98 66l6 8M62 66l-4-6" stroke="#1FA33A" strokeWidth="2" />
      <motion.circle {...d(1.2, 0.4)} cx="109" cy="66" r="2.4" fill="#1FA33A" stroke="none" />
      <motion.circle {...d(1.25, 0.4)} cx="105" cy="75" r="2.4" fill="#1FA33A" stroke="none" />
    </svg>
  );
}

/**
 * Shown on the first visit of a session while fonts and the 3D globe load.
 * Never blocks for more than 2.5s; can be skipped (button or Esc).
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const { t } = useLang();
  const [visible, setVisible] = useState(() => readSession('gl-preloaded') !== '1' && !prefersReducedMotion());
  const [progress, setProgress] = useState(0);
  const parts = useRef({ fonts: 0, load: 0, globe: 0 });
  const doneRef = useRef(false);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    writeSession('gl-preloaded', '1');
    setProgress(1);
    window.setTimeout(() => setVisible(false), 250);
  };

  useEffect(() => {
    if (!visible) {
      onDone();
      return;
    }
    const start = performance.now();
    const update = () => {
      const p = parts.current;
      const value = p.fonts * 0.25 + p.load * 0.3 + p.globe * 0.45;
      setProgress((prev) => Math.max(prev, value));
      if (value >= 0.999 && performance.now() - start >= MIN_MS) finish();
    };
    // Simulated trickle so the ring always moves
    const trickle = window.setInterval(() => {
      setProgress((prev) => Math.min(0.92, Math.max(prev, (performance.now() - start) / MAX_MS)));
      update();
    }, 100);
    void document.fonts?.ready.then(() => {
      parts.current.fonts = 1;
      update();
    });
    const onLoad = () => {
      parts.current.load = 1;
      update();
    };
    if (document.readyState === 'complete') onLoad();
    else window.addEventListener('load', onLoad, { once: true });
    const off = onGlobeReady(() => {
      parts.current.globe = 1;
      update();
    });
    const cap = window.setTimeout(finish, MAX_MS);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && finish();
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearInterval(trickle);
      window.clearTimeout(cap);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('load', onLoad);
      off();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const circumference = 2 * Math.PI * 70;

  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[100] grid place-items-center bg-[rgba(6,11,34,.84)]"
          role="status"
          aria-live="polite"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04, filter: 'blur(6px)' }}
          transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
        >
          <span className="sr-only">{t('preloader.loading')}</span>
          <div className="relative h-44 w-44">
            <svg viewBox="0 0 160 160" className="absolute inset-0 -rotate-90" aria-hidden="true">
              <circle cx="80" cy="80" r="70" stroke="rgba(255,255,255,.08)" strokeWidth="3" fill="none" />
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke="#D4A017"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - progress)}
                style={{ transition: 'stroke-dashoffset .25s ease-out', filter: 'drop-shadow(0 0 6px rgba(212,160,23,.7))' }}
              />
            </svg>
            <GMark className="absolute inset-7" />
          </div>
          <div className="absolute bottom-10 flex flex-col items-center gap-4">
            <p className="font-display text-sm font-semibold uppercase tracking-[0.35em] text-white/70 [:root[lang=ar]_&]:tracking-normal" aria-hidden="true">
              GraceLink Group
            </p>
            <button type="button" onClick={finish} className="rounded-full border border-white/20 px-5 py-2 text-sm text-white/80 transition-colors hover:border-brand-gold hover:text-brand-gold">
              {t('preloader.skip')}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
