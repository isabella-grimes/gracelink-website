import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AirlineChip } from '../components/AirlineChip';
import { Icon } from '../components/Icon';
import { SectionHeading } from '../components/SplitText';
import { airlineTotal, featuredAirlines, loadAllAirlines, type Airline } from '../data/airlines';
import { site } from '../data/site';
import { useLang } from '../i18n';
import { useReducedMotion } from '../lib/media';

const AirlineDirectory = lazy(() => import('../components/AirlineDirectory').then((m) => ({ default: m.AirlineDirectory })));
const NAVY = '#0b1438';

function Row({ items, reverse, duration }: { items: Airline[]; reverse?: boolean; duration: number }) {
  const list = (copy: number) => (
    <ul className="flex shrink-0 items-center gap-5 pe-5 md:gap-6 md:pe-6" aria-hidden={copy > 0 || undefined}>
      {items.map((a) => (
        <li key={`${a.c}-${copy}`}>
          <AirlineChip a={a} decorative={copy > 0} notch={NAVY} eager />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="group flex overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)]" dir="ltr">
      <div
        className={`flex w-max ${reverse ? 'animate-marquee-rev' : 'animate-marquee'} group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]`}
        style={{ ['--marquee-duration' as string]: `${duration}s` }}
      >
        {list(0)}
        {list(1)}
      </div>
    </div>
  );
}

/** Dashed great-circle route with a plane flying along it (decorative). */
function FlightPath({ animate }: { animate: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1200 260" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-10 h-56 w-full opacity-60">
      <path id="airline-route" d="M-40 230 C 260 20, 940 20, 1240 230" fill="none" stroke="rgba(212,160,23,.45)" strokeWidth="2" strokeDasharray="2 12" strokeLinecap="round" />
      <g>
        <path d="M0 0 L-14 -6 L-10 0 L-14 6 Z M-6 -2 L-12 -12 L-9 -12 L0 -2 Z M-6 2 L-12 12 L-9 12 L0 2 Z" fill="#D4A017" transform="scale(1.4)" />
        {animate && <animateMotion dur="16s" repeatCount="indefinite" rotate="auto"><mpath href="#airline-route" /></animateMotion>}
      </g>
    </svg>
  );
}

export function Airlines() {
  const { t, l } = useLang();
  const reduced = useReducedMotion();
  const [near, setNear] = useState(false);
  const [open, setOpen] = useState(false);
  const section = useRef<HTMLElement>(null);
  const travel = site.iata.find((a) => a.id === 'travel');

  // Only mount the logo rows (and fetch their images) when the section is close.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '800px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const third = Math.ceil(featuredAirlines.length / 3);
  const rows = [featuredAirlines.slice(0, third), featuredAirlines.slice(third, third * 2), featuredAirlines.slice(third * 2)];
  const totalLabel = airlineTotal.toLocaleString('en-US');

  return (
    <section
      ref={section}
      id="airlines"
      aria-labelledby="airlines-title"
      className="section relative overflow-hidden text-white"
      style={{ background: `radial-gradient(1200px 500px at 50% -10%, rgba(212,160,23,.16), transparent 60%), linear-gradient(180deg, #101c4a, ${NAVY})` }}
    >
      <FlightPath animate={near && !reduced} />
      <div className="container relative">
        <SectionHeading id="airlines-title" align="center" tone="light" eyebrow={t('airlines.eyebrow')} title={t('airlines.title')} intro={t('airlines.subtitle')} />
        <ul className="mx-auto mt-8 flex max-w-5xl flex-wrap items-center justify-center gap-3 text-sm">
          <li className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2">
            <Icon name="plane" size={16} className="text-brand-gold" />
            <span dir="ltr" className="font-bold tabular-nums">{totalLabel}</span> {t('airlines.statAirlines')}
          </li>
          {travel && (
            <li className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2">
              <Icon name="shield" size={16} className="text-brand-gold" />
              {t('airlines.statIata', { type: l(travel.type) })} · <span dir="ltr" className="font-bold tabular-nums">{travel.code}</span>
            </li>
          )}
          <li className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2">
            <Icon name="globe" size={16} className="text-brand-gold" />
            {t('airlines.statGds')}
          </li>
        </ul>
      </div>

      <div className="relative mt-12 min-h-[252px]">
        {near &&
          (reduced ? (
            <ul className="container flex flex-wrap items-center justify-center gap-4" dir="ltr">
              {featuredAirlines.map((a) => (
                <li key={a.c}>
                  <AirlineChip a={a} notch={NAVY} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-4">
              <Row items={rows[0]} duration={70} />
              <Row items={rows[1]} reverse duration={62} />
              <Row items={rows[2]} duration={78} />
            </div>
          ))}
      </div>

      <div className="container relative mt-12 flex flex-col items-center gap-6">
        <button
          type="button"
          onClick={() => setOpen(true)}
          onPointerEnter={() => void loadAllAirlines()}
          onFocus={() => void loadAllAirlines()}
          aria-haspopup="dialog"
          className="inline-flex items-center gap-2 rounded-full bg-brand-gold px-6 py-3 font-semibold text-brand-navy shadow-[0_12px_30px_-12px_rgba(212,160,23,.8)] transition-transform hover:-translate-y-0.5"
        >
          <Icon name="grid" size={18} />
          {t('airlines.browse', { count: airlineTotal, formatted: totalLabel })}
        </button>
        <p className="max-w-3xl text-center text-sm text-white/60">{t('airlines.disclaimer')}</p>
      </div>

      {open && (
        <Suspense fallback={null}>
          <AirlineDirectory open={open} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </section>
  );
}
