import { AnimatePresence, motion } from 'framer-motion';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { airlineLogoUrl, airlineSize, loadAllAirlines, type Airline } from '../data/airlines';
import { useLang } from '../i18n';
import { getLenis } from '../lib/smoothScroll';
import { Icon } from './Icon';

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Full-screen, searchable directory of every airline logo (loaded on demand). */
export function AirlineDirectory({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useLang();
  const [all, setAll] = useState<Airline[] | null>(null);
  const [query, setQuery] = useState('');
  const deferred = useDeferredValue(query);
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    loadAllAirlines().then((list) => alive && setAll(list));
    const previouslyFocused = document.activeElement as HTMLElement | null;
    getLenis()?.stop();
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => input.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('input, button');
        const first = f[0];
        const last = f[f.length - 1];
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
      alive = false;
      window.removeEventListener('keydown', onKey);
      getLenis()?.start();
      document.body.style.overflow = '';
      previouslyFocused?.focus();
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    if (!all) return [];
    const q = fold(deferred.trim());
    if (!q) return all;
    const exact = all.filter((a) => a.c.toLowerCase() === q);
    return [...exact, ...all.filter((a) => a.c.toLowerCase() !== q && (fold(a.n).includes(q) || a.c.toLowerCase().startsWith(q)))];
  }, [all, deferred]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="airline-directory-title"
          className="fixed inset-0 z-[110] flex items-stretch justify-center bg-[rgba(4,8,24,.88)] p-0 backdrop-blur-md sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            ref={panel}
            className="flex h-full w-full max-w-6xl flex-col overflow-hidden bg-bg shadow-2xl sm:h-[88vh] sm:rounded-3xl"
            initial={{ y: 24, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 16, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          >
            <div className="border-b border-line bg-surface px-5 py-4 sm:px-8 sm:py-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 id="airline-directory-title" className="font-display text-xl font-extrabold text-ink sm:text-2xl">
                    {t('airlines.directoryTitle')}
                  </h2>
                  <p className="mt-1 text-sm text-muted" aria-live="polite">
                    {all ? t('airlines.results', { count: results.length, formatted: results.length.toLocaleString() }) : t('airlines.loading')}
                  </p>
                </div>
                <button type="button" onClick={onClose} aria-label={t('iata.close')} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-navy text-white hover:bg-brand-gold hover:text-brand-navy">
                  <Icon name="close" />
                </button>
              </div>
              <label className="relative mt-4 block">
                <span className="sr-only">{t('airlines.search')}</span>
                <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  ref={input}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('airlines.search')}
                  autoComplete="off"
                  spellCheck={false}
                  className="h-12 w-full rounded-full border border-line bg-bg ps-12 pe-5 text-ink outline-none placeholder:text-muted focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/30"
                />
              </label>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-8" data-lenis-prevent>
              {all && results.length === 0 && <p className="py-16 text-center text-muted">{t('airlines.noResults')}</p>}
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" dir="ltr">
                {results.map((a) => {
                  const { width, height } = a.p ? { width: 0, height: 0 } : airlineSize(a, 2600, 20, 40, 136);
                  return (
                    <li
                      key={a.c}
                      className={`flex flex-col items-center justify-between gap-2 rounded-2xl p-3 text-center ring-1 [contain-intrinsic-size:auto_120px] [content-visibility:auto] ${
                        a.d ? 'bg-[#1B2A6B] ring-white/10' : 'bg-white ring-black/5'
                      }`}
                    >
                      <span className="flex h-14 items-center">
                        {a.p ? (
                          <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full bg-[#1B2A6B]/[.07] font-mono text-sm font-bold tracking-wider text-[#1B2A6B]/70">
                            {a.c}
                          </span>
                        ) : (
                          <img src={airlineLogoUrl(a)} width={width} height={height} alt="" loading="lazy" decoding="async" style={{ width, height }} className="object-contain" />
                        )}
                      </span>
                      <span className={`line-clamp-2 text-xs font-semibold leading-snug ${a.d ? 'text-white' : 'text-[#1B2A6B]'}`}>
                        {a.n} <span className="font-mono opacity-60">· {a.c}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
