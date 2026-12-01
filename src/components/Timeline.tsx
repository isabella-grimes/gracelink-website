import { useRef } from 'react';
import { milestones, type Milestone } from '../data/timeline';
import { useLang } from '../i18n';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { useMediaQuery, useReducedMotion } from '../lib/media';
import { Icon } from './Icon';
import { Reveal } from './Reveal';

function MilestoneCard({ m, index }: { m: Milestone; index: number }) {
  const { t, l } = useLang();
  return (
    <article className="relative h-full rounded-3xl border border-line bg-surface p-6 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-navy text-brand-gold dark:bg-white/10">
          <Icon name={m.icon} size={22} />
        </span>
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          {m.stage ? t('about.year', { n: m.stage }) : `0${index + 1}`.slice(-2)}
        </span>
      </div>
      {(m.year || m.yearLabel) && (
        <p className="mt-5 font-display text-2xl font-extrabold text-accent-ink">{m.yearLabel ? l(m.yearLabel) : m.year}</p>
      )}
      <h3 className={`${m.year || m.yearLabel ? 'mt-2' : 'mt-5'} text-lg font-bold leading-snug text-ink`}>{l(m.title)}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{l(m.text)}</p>
    </article>
  );
}

/** Horizontal, scroll-driven timeline on desktop; vertical list on mobile / reduced motion. */
export function Timeline() {
  const { t, isRTL } = useLang();
  const desktop = useMediaQuery('(min-width: 1024px)');
  const reduced = useReducedMotion();
  const horizontal = desktop && !reduced;
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!horizontal || !wrap.current || !track.current) return;
      const distance = () => Math.max(0, track.current!.scrollWidth - wrap.current!.clientWidth);
      const tween = gsap.to(track.current, {
        x: () => (isRTL ? distance() : -distance()),
        ease: 'none',
        scrollTrigger: {
          trigger: wrap.current,
          start: 'center center',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => bar.current && (bar.current.style.transform = `scaleX(${self.progress})`),
        },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    },
    { dependencies: [horizontal, isRTL], revertOnUpdate: true },
  );

  // Pins change page height — let other triggers recompute
  useGSAP(() => void ScrollTrigger.refresh(), { dependencies: [horizontal, isRTL] });

  if (!horizontal) {
    return (
      <div>
        <h3 className="font-display text-2xl font-bold text-ink">{t('about.timelineTitle')}</h3>
        <ol className="relative mt-8 space-y-6 border-s-2 border-dashed border-line ps-8">
          {milestones.map((m, i) => (
            <Reveal as="li" key={m.id} className="relative">
              <span aria-hidden="true" className="absolute -start-[41px] top-7 h-4 w-4 rounded-full border-4 border-bg bg-brand-gold" />
              <MilestoneCard m={m} index={i} />
            </Reveal>
          ))}
        </ol>
      </div>
    );
  }

  return (
    <div ref={wrap} className="overflow-hidden py-6">
      <div className="mb-8 flex items-end justify-between gap-6">
        <h3 className="font-display text-2xl font-bold text-ink">{t('about.timelineTitle')}</h3>
        <p className="text-sm text-muted">{t('about.timelineHint')}</p>
      </div>
      <div className="relative mb-8 h-[3px] rounded-full bg-line">
        <div ref={bar} className={`absolute inset-0 rounded-full bg-gradient-to-r from-brand-royal to-brand-gold ${isRTL ? 'origin-right' : 'origin-left'}`} style={{ transform: 'scaleX(0)' }} />
      </div>
      <ol ref={track} className="flex w-max gap-6 pe-[10vw] will-change-transform">
        {milestones.map((m, i) => (
          <li key={m.id} className="w-[340px] shrink-0 xl:w-[380px]">
            <MilestoneCard m={m} index={i} />
          </li>
        ))}
      </ol>
    </div>
  );
}
