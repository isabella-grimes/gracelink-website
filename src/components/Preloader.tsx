import { assetUrl } from '../lib/assets';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useLang } from '../i18n';
import { onGlobeReady } from '../lib/heroState';
import { prefersReducedMotion } from '../lib/media';
import { readSession, writeSession } from '../lib/storage';

const MAX_MS = 2500;
/** Long enough for the logo animation to finish */
const MIN_MS = 2000;

const L = (name: string) => assetUrl(`logos/loader/${name}.webp`);

/**
 * The real GraceLink Group logo, assembled layer by layer (ring → G → skyline &
 * road → globe → wordmark). Same markup as the HTML first paint (build/htmlI18n.ts);
 * styles live in src/styles/index.css.
 */
export function LogoLoader({ progress, offsetMs = 0 }: { progress: number; offsetMs?: number }) {
  return (
    <div className="gl-loader" aria-hidden="true" style={{ ['--gl-t' as string]: `${-offsetMs}ms` }}>
      <div className="gl-loader__emblem">
        <span className="gl-loader__halo" />
        <img className="gl-l-ring" src={L('ring')} alt="" />
        <img className="gl-l-g" src={L('g')} alt="" />
        <img className="gl-l-city" src={L('city')} alt="" />
        <img className="gl-l-globe" src={L('globe')} alt="" />
        <span className="gl-loader__shine" />
      </div>
      <img className="gl-l-word" src={L('word')} alt="" width={520} height={165} />
      <div className="gl-loader__bar">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
    </div>
  );
}

/** How far the HTML version of the animation already got (so the app continues it seamlessly). */
function shellElapsedMs(): number {
  try {
    const ring = document.querySelector('.gl-pre-o .gl-l-ring');
    const t = ring?.getAnimations?.()[0]?.currentTime;
    return typeof t === 'number' ? t : 0;
  } catch {
    return 0;
  }
}

/**
 * Shown on the first visit of a session while fonts and the 3D globe load.
 * Never blocks for more than 2.5s; can be skipped (button or Esc).
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const { t } = useLang();
  const [visible, setVisible] = useState(() => readSession('gl-preloaded') !== '1' && !prefersReducedMotion());
  const [progress, setProgress] = useState(0);
  const [offsetMs] = useState(shellElapsedMs);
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
          <LogoLoader progress={progress} offsetMs={offsetMs} />
          <div className="absolute bottom-10 flex flex-col items-center gap-4">
            <button type="button" onClick={finish} className="rounded-full border border-white/20 px-5 py-2 text-sm text-white/80 transition-colors hover:border-brand-gold hover:text-brand-gold">
              {t('preloader.skip')}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
