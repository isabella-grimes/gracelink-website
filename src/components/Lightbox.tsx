import { AnimatePresence, motion, useMotionValue } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLang } from '../i18n';
import { getLenis } from '../lib/smoothScroll';
import { Icon } from './Icon';

const ZOOMS = [1, 1.6, 2.4, 3.2];

/** Accessible full-screen viewer with zoom (buttons, wheel, double-click) and drag-to-pan. */
export function Lightbox({ open, onClose, label, children }: { open: boolean; onClose: () => void; label: string; children: ReactNode }) {
  const { t } = useLang();
  const [zoomIndex, setZoomIndex] = useState(0);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const zoom = ZOOMS[zoomIndex];

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    getLenis()?.stop();
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === '+' || e.key === '=') setZoomIndex((z) => Math.min(ZOOMS.length - 1, z + 1));
      if (e.key === '-') setZoomIndex((z) => Math.max(0, z - 1));
      if (e.key === 'Tab' && dialog.current) {
        const focusables = dialog.current.querySelectorAll<HTMLElement>('button');
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      getLenis()?.start();
      document.body.style.overflow = '';
      previouslyFocused?.focus();
    };
  }, [open, onClose]);

  useEffect(() => {
    if (zoomIndex === 0) {
      x.set(0);
      y.set(0);
    }
  }, [zoomIndex, x, y]);

  useEffect(() => {
    if (!open) setZoomIndex(0);
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={dialog}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          className="fixed inset-0 z-[110] flex flex-col bg-[rgba(4,8,24,.92)] backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          data-lenis-prevent
        >
          <div className="flex items-center justify-end gap-2 p-4">
            <button type="button" className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-white hover:border-brand-gold disabled:opacity-40" onClick={() => setZoomIndex((z) => Math.max(0, z - 1))} disabled={zoomIndex === 0} aria-label={t('iata.zoomOut')}>
              <Icon name="zoom-out" />
            </button>
            <span className="min-w-[3.5rem] text-center text-sm tabular-nums text-white/70" aria-live="polite">{Math.round(zoom * 100)}%</span>
            <button type="button" className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-white hover:border-brand-gold disabled:opacity-40" onClick={() => setZoomIndex((z) => Math.min(ZOOMS.length - 1, z + 1))} disabled={zoomIndex === ZOOMS.length - 1} aria-label={t('iata.zoomIn')}>
              <Icon name="zoom-in" />
            </button>
            <button ref={closeBtn} type="button" className="ms-2 grid h-11 w-11 place-items-center rounded-full bg-white text-brand-navy hover:bg-brand-gold" onClick={onClose} aria-label={t('iata.close')}>
              <Icon name="close" />
            </button>
          </div>
          <div
            className="relative flex-1 overflow-hidden"
            onClick={(e) => e.target === e.currentTarget && zoomIndex === 0 && onClose()}
            onWheel={(e) => setZoomIndex((z) => Math.min(ZOOMS.length - 1, Math.max(0, z + (e.deltaY < 0 ? 1 : -1))))}
          >
            <motion.div
              className="absolute inset-0 m-auto flex max-h-full max-w-5xl items-center justify-center p-4 sm:p-10"
              style={{ x, y, cursor: zoomIndex > 0 ? 'grab' : 'zoom-in', touchAction: zoomIndex > 0 ? 'none' : 'auto' }}
              animate={{ scale: zoom }}
              transition={{ type: 'spring', stiffness: 260, damping: 28 }}
              drag={zoomIndex > 0}
              dragMomentum
              dragElastic={0.1}
              onDoubleClick={() => setZoomIndex((z) => (z === 0 ? 2 : 0))}
              initial={{ scale: 0.92 }}
            >
              {children}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
