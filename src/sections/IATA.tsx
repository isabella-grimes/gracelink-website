import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { CertificateFrame, VerifiedSeal } from '../components/CertificateFrame';
import { Icon } from '../components/Icon';
import { Logo } from '../components/Logo';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SplitText';
import { site } from '../data/site';
import { useLang } from '../i18n';
import { useReducedMotion } from '../lib/media';

export function IATA() {
  const { t, l } = useLang();
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const points = t('iata.points', { returnObjects: true }) as unknown as string[];
  const current = site.iata[active];

  const onTabKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const n = site.iata.length;
    const rtl = document.documentElement.dir === 'rtl';
    const fwd = (e.key === 'ArrowRight') !== rtl;
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (active + (fwd ? 1 : n - 1)) % n;
    setActive(next);
    document.getElementById(`iata-tab-${site.iata[next].id}`)?.focus();
  };

  return (
    <section id="iata" aria-labelledby="iata-title" className="section overflow-hidden bg-bg">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-line to-transparent" />
      <div className="container grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <div className="mb-8 flex items-center gap-5">
            <Logo src="certificates/iata-logo.svg" name="IATA" height={56} color="#1B2A6B" />
            <VerifiedSeal label={t('iata.verified')} />
          </div>
          <SectionHeading id="iata-title" eyebrow={t('iata.eyebrow')} title={t('iata.title')} />
          <Reveal>
            <p className="mt-6 text-lg leading-relaxed text-muted">{t('iata.text')}</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {site.iata.map((a, i) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-controls="iata-certificate"
                    aria-pressed={active === i}
                    className={`h-full w-full rounded-2xl border bg-surface p-5 text-start transition-colors ${
                      active === i ? 'border-brand-gold shadow-[0_10px_30px_-18px_rgba(184,134,11,.8)]' : 'border-line hover:border-brand-gold/60'
                    }`}
                  >
                    <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-accent-ink">
                      <Icon name={a.id === 'travel' ? 'plane' : 'box'} size={16} />
                      IATA {l(a.type)}
                    </span>
                    <span className="mt-1 block text-sm font-semibold text-muted">{l(a.company)}</span>
                    <span className="mt-3 block text-xs font-semibold uppercase tracking-[0.14em] text-muted">{t('iata.codeLabel')}</span>
                    <span dir="ltr" className="block font-display text-2xl font-extrabold tabular-nums tracking-wider text-ink rtl:text-right">
                      {a.code}
                    </span>
                    <span className="mt-2 block text-sm text-muted">
                      {l(a.scope)}
                      {a.model ? ` · ${l(a.model)}` : ''} · {t('iata.valid', { year: a.validity })}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted">
              {t('iata.holderLabel')}: <span className="font-semibold text-ink">{l(site.iataHolder)}</span>
            </p>
            <ul className="mt-6 space-y-3">
              {Array.isArray(points) &&
                points.map((p) => (
                  <li key={p} className="flex items-start gap-3 text-ink">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-gold/20 text-accent-ink">
                      <Icon name="check" size={14} strokeWidth={2.4} />
                    </span>
                    {p}
                  </li>
                ))}
            </ul>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <div role="tablist" aria-label={t('iata.tabsLabel')} onKeyDown={onTabKey} className="mx-auto mb-5 flex w-fit gap-1 rounded-full border border-line bg-surface p-1">
            {site.iata.map((a, i) => (
              <button
                key={a.id}
                id={`iata-tab-${a.id}`}
                type="button"
                role="tab"
                aria-selected={active === i}
                aria-controls="iata-certificate"
                tabIndex={active === i ? 0 : -1}
                onClick={() => setActive(i)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  active === i ? 'bg-brand-navy text-white' : 'text-muted hover:text-ink'
                }`}
              >
                <Icon name={a.id === 'travel' ? 'plane' : 'box'} size={16} />
                {t(a.id === 'travel' ? 'iata.tabTravel' : 'iata.tabCargo')}
              </button>
            ))}
          </div>
          <div id="iata-certificate" role="tabpanel" aria-labelledby={`iata-tab-${current.id}`}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, rotateX: -6 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: reduced ? 0.15 : 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <CertificateFrame a={current} />
              </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
