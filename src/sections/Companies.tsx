import { AnimatePresence, motion } from 'framer-motion';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { CompanyDetails } from '../components/CompanyDetails';
import { Icon } from '../components/Icon';
import { Logo } from '../components/Logo';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SplitText';
import { TiltCard } from '../components/TiltCard';
import { companies, type Company } from '../data/companies';
import { useLang } from '../i18n';
import { ScrollTrigger, useGSAP } from '../lib/gsap';
import { opticalHeight } from '../lib/assets';
import { hasWebGL, useMediaQuery, useReducedMotion } from '../lib/media';
import { needsGyroPermission, requestGyroPermission, startTiltTracking, tilt } from '../lib/motion';
import { flipLogo, HOVER_TURN, logoShowsBack, logoSpin, releaseLogo, resetLogo } from '../lib/logoSpin';
import { showcaseState } from '../lib/showcaseState';
import { getLenis, scrollToTarget } from '../lib/smoothScroll';
import { useIsDark } from '../lib/theme';

const CompanyStage = lazy(() => import('../three/CompanyStage'));

/** Brand-tinted backdrop for a company scene (Labayak: deep navy + Kiswah-style pattern). */
function SceneBackdrop({ company, visible }: { company: Company; visible: boolean }) {
  const isLabayak = company.id === 'labayak';
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 transition-opacity duration-700"
      style={{
        opacity: visible ? 1 : 0,
        background: isLabayak
          ? 'radial-gradient(70% 60% at 50% 45%, #1b2a6b 0%, #0b1438 70%)'
          : `radial-gradient(60% 55% at 50% 45%, ${company.color}30 0%, ${company.color}0d 55%, transparent 80%)`,
      }}
    >
      {isLabayak && <div className="kiswah-pattern absolute inset-0 opacity-[0.12]" />}
    </div>
  );
}

/** DOM logo with cursor / gyroscope tilt and parallax depth (mobile, reduced-motion & pre-3D fallback). */
function TiltLogo({ company, size = 120 }: { company: Company; size?: number }) {
  const { t, l } = useLang();
  const reduced = useReducedMotion();
  const wrap = useRef<HTMLButtonElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const flipTarget = useRef(0);
  const onDark = company.id === 'labayak';

  useEffect(() => {
    if (reduced) return;
    startTiltTracking();
    let raf = 0;
    let visible = false;
    let rx = 0;
    let ry = 0;
    let fa = 0;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) raf = requestAnimationFrame(tick);
    });
    const tick = () => {
      if (!visible) return;
      rx += (-tilt.y * 14 - rx) * 0.08;
      ry += (tilt.x * 18 - ry) * 0.08;
      fa += (flipTarget.current - fa) * 0.12;
      const now = performance.now() / 1000;
      if (logo.current) logo.current.style.transform = `rotateX(${rx}deg) rotateY(${ry + fa}deg) translateZ(40px) translateY(${Math.sin(now * 1.2) * 6}px)`;
      if (glow.current) glow.current.style.transform = `translate(${ry * -1.2}px, ${rx * 1.2}px) translateZ(-60px)`;
      raf = requestAnimationFrame(tick);
    };
    if (wrap.current) io.observe(wrap.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  const toggle = () => {
    flipTarget.current += 180;
    setFlipped((f) => !f);
  };

  return (
    <button
      ref={wrap}
      type="button"
      onClick={toggle}
      aria-pressed={flipped}
      aria-label={`${t('companies.flip')}: ${l(company.name)}`}
      className="group relative grid w-full cursor-pointer place-items-center rounded-3xl outline-none [perspective:900px] focus-visible:ring-2 focus-visible:ring-brand-gold"
      style={{ minHeight: size * 2 }}
    >
      <div ref={glow} aria-hidden="true" className="absolute h-3/4 w-3/4 rounded-full blur-3xl" style={{ background: `radial-gradient(circle, ${company.color}55, transparent 70%)` }} />
      <div ref={logo} className="relative [transform-style:preserve-3d]" style={reduced ? { transform: `rotateY(${flipped ? 180 : 0}deg)` } : undefined}>
        <div className="[backface-visibility:hidden]">
          <Logo src={company.logo} name={l(company.name)} height={size} color={company.color} tone={onDark ? 'light' : 'auto'} className="max-w-[80vw]" />
        </div>
        {/* Flip side: name and tagline */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 w-[min(78vw,300px)] text-center [backface-visibility:hidden]"
          style={{ transform: 'translate(-50%, -50%) rotateY(180deg)' }}
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] [:root[lang=ar]_&]:tracking-normal" style={{ color: onDark ? company.color : undefined }}>
            <span className={onDark ? '' : 'text-accent-ink'}>{l(company.eyebrow)}</span>
          </p>
          <p className={`mt-2 font-display text-2xl font-extrabold leading-tight ${onDark ? 'text-white' : 'text-ink'}`}>{l(company.name)}</p>
          <span aria-hidden="true" className="mx-auto mt-3 block h-1 w-10 rounded-full" style={{ background: company.color }} />
          {company.tagline && <p className={`mt-3 text-sm italic ${onDark ? 'text-white/80' : 'text-muted'}`}>{l(company.tagline)}</p>}
        </div>
      </div>
      <span className={`pointer-events-none absolute bottom-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium opacity-70 transition-opacity group-hover:opacity-100 ${onDark ? 'bg-white/10 text-white' : 'bg-ink/5 text-muted'}`}>
        {t('companies.flipHintTouch')}
      </span>
    </button>
  );
}

/** The 3D logo follows the mouse; drag to spin it, click to flip it to its name side (keyboard: focus-only button). */
function StageControls({ active, companyName, onDark }: { active: number; companyName: string; onDark: boolean }) {
  const { t } = useLang();
  const [used, setUsed] = useState(false);
  const [back, setBack] = useState(false);
  const drag = useRef({ id: -1, x: 0, startX: 0, last: 0, moved: false });

  useEffect(() => {
    resetLogo();
    setBack(false);
  }, [active]);
  useEffect(
    () => () => {
      logoSpin.hover = 0;
    },
    [],
  );

  const done = () => {
    setUsed(true);
    setBack(logoShowsBack());
  };
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, x: e.clientX, startX: e.clientX, last: performance.now(), moved: false };
    logoSpin.dragging = true;
    logoSpin.vel = 0;
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') {
      const r = e.currentTarget.getBoundingClientRect();
      logoSpin.hover = (((e.clientX - r.left) / r.width) * 2 - 1) * HOVER_TURN;
    }
    const d = drag.current;
    if (d.id !== e.pointerId) return;
    const now = performance.now();
    const step = (e.clientX - d.x) * 0.011;
    d.x = e.clientX;
    if (Math.abs(e.clientX - d.startX) > 6) d.moved = true;
    logoSpin.angle += step;
    logoSpin.vel = logoSpin.vel * 0.6 + (step / (Math.max(8, now - d.last) / 1000)) * 0.4;
    d.last = now;
  };
  const onEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d.id !== e.pointerId) return;
    d.id = -1;
    if (!d.moved && e.type === 'pointerup') {
      logoSpin.dragging = false;
      flipLogo();
    } else {
      if (performance.now() - d.last > 90) logoSpin.vel = 0; // held still before letting go
      releaseLogo();
    }
    done();
  };

  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10 cursor-grab touch-pan-y select-none active:cursor-grabbing"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onEnd}
        onPointerCancel={onEnd}
        onPointerLeave={() => void (logoSpin.hover = 0)}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex items-center justify-center gap-3">
        <span
          aria-hidden="true"
          className={`rounded-full px-3.5 py-1.5 text-xs font-medium backdrop-blur transition-opacity duration-500 ${used ? 'opacity-0' : 'opacity-100'} ${onDark ? 'bg-white/10 text-white' : 'bg-ink/75 text-white'}`}
        >
          {t('companies.flipHint')}
        </span>
        <button
          type="button"
          onClick={() => {
            flipLogo();
            done();
          }}
          aria-pressed={back}
          aria-label={`${t('companies.flip')}: ${companyName}`}
          className={`pointer-events-auto sr-only rounded-full border text-xs font-semibold backdrop-blur focus-visible:not-sr-only focus-visible:!px-4 focus-visible:!py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold ${onDark ? 'border-white/20 bg-white/10 text-white' : 'border-ink/10 bg-ink/75 text-white'}`}
        >
          {t('companies.flip')}
        </button>
      </div>
    </>
  );
}

/* ───────────────────────── Desktop: pinned 3D showcase ───────────────────────── */

function PinnedShowcase() {
  const { t, l, lang } = useLang();
  const isDark = useIsDark();
  const reduced = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [load, setLoad] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [stageReady, setStageReady] = useState(false);
  const webgl = useMemo(hasWebGL, []);
  const n = companies.length;

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const near = new IntersectionObserver(([e]) => e.isIntersecting && setLoad(true), { rootMargin: '120% 0px' });
    const vis = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    near.observe(el);
    vis.observe(el);
    return () => {
      near.disconnect();
      vis.disconnect();
    };
  }, []);

  useEffect(() => {
    startTiltTracking();
  }, []);

  useGSAP(
    () => {
      if (!wrap.current) return;
      const st = ScrollTrigger.create({
        trigger: wrap.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const p = self.progress * (n - 1);
          showcaseState.progress = p;
          const idx = Math.round(p);
          setActive((prev) => (prev === idx ? prev : idx));
        },
      });
      return () => st.kill();
    },
    { dependencies: [n] },
  );

  const jumpTo = (i: number) => {
    const el = wrap.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    const target = top + (range * i) / (n - 1) + 2;
    if (getLenis()) scrollToTarget(target);
    else window.scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' });
  };

  const company = companies[active];

  return (
    <div ref={wrap} style={{ height: `${n * 100}vh` }} className="relative">
      <div className="sticky top-0 flex h-screen items-center overflow-hidden pt-[72px]">
        <div className="container grid h-full max-h-[860px] grid-cols-12 items-center gap-8 py-6">
          {/* progress rail */}
          <nav aria-label={t('companies.eyebrow')} className="col-span-1 flex flex-col items-center gap-3 self-center">
            <span className="mb-2 text-xs font-semibold tabular-nums text-muted">{t('companies.counter', { current: active + 1, total: n })}</span>
            {companies.map((c, i) => (
              <button
                key={c.id}
                type="button"
                onClick={() => jumpTo(i)}
                aria-label={t('companies.jumpTo', { name: l(c.name) })}
                aria-current={i === active ? 'step' : undefined}
                className="group relative grid h-8 w-8 place-items-center rounded-full"
              >
                <span
                  className="block rounded-full transition-all duration-500"
                  style={{ width: i === active ? 12 : 8, height: i === active ? 36 : 8, background: i === active ? c.color : 'rgb(var(--line))' }}
                />
                <span className="pointer-events-none absolute start-10 whitespace-nowrap rounded-full bg-surface px-3 py-1 text-xs font-semibold text-ink opacity-0 shadow-card transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {l(c.short)}
                </span>
              </button>
            ))}
          </nav>

          {/* details */}
          <div className="col-span-5 self-center" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div key={company.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
                <CompanyDetails company={company} variant="panel" />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* 3D stage */}
          <div className="relative col-span-6 h-full max-h-[720px] min-h-[420px] overflow-hidden rounded-[40px]">
            {companies.map((c, i) => (
              <SceneBackdrop key={c.id} company={c} visible={i === active} />
            ))}
            {(!stageReady || !webgl) && (
              <div className="absolute inset-0 grid place-items-center">
                <AnimatePresence mode="wait">
                  <motion.div key={company.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
                    <TiltLogo company={company} size={140} />
                  </motion.div>
                </AnimatePresence>
              </div>
            )}
            {load && webgl && (
              <div className={`absolute inset-0 transition-opacity duration-700 ${stageReady ? 'opacity-100' : 'opacity-0'}`}>
                <Suspense fallback={null}>
                  <CompanyStage active={onScreen} lang={lang} reducedMotion={reduced} dark={isDark} onReady={() => setStageReady(true)} />
                </Suspense>
              </div>
            )}
            {stageReady && webgl && <StageControls active={active} companyName={l(company.name)} onDark={company.id === 'labayak' || isDark} />}
            <p className="sr-only">{l(company.name)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Mobile / reduced motion: stacked ───────────────────────── */

function StackedShowcase() {
  const { t } = useLang();
  const [askGyro, setAskGyro] = useState(false);
  useEffect(() => {
    startTiltTracking();
    setAskGyro(needsGyroPermission());
  }, []);

  return (
    <div className="container mt-10 space-y-8">
      {askGyro && (
        <button
          type="button"
          className="btn-outline w-full"
          onClick={async () => {
            await requestGyroPermission();
            setAskGyro(false);
          }}
        >
          <Icon name="gyro" size={18} /> {t('companies.enableMotion')}
        </button>
      )}
      {companies.map((c) => (
        <Reveal key={c.id}>
          <article
            aria-labelledby={`co-${c.id}`}
            className={`relative overflow-hidden rounded-[32px] border p-6 sm:p-10 ${c.id === 'labayak' ? 'on-dark border-white/10 bg-brand-deep' : 'border-line bg-surface'}`}
          >
            {c.id === 'labayak' && <div aria-hidden="true" className="kiswah-pattern absolute inset-0 opacity-[0.1]" />}
            <div aria-hidden="true" className="pointer-events-none absolute -end-24 -top-24 h-72 w-72 rounded-full blur-3xl" style={{ background: `${c.color}33` }} />
            <div className="relative grid items-center gap-8 md:grid-cols-5">
              <div className="md:col-span-2">
                <TiltLogo company={c} size={96} />
              </div>
              <div className="md:col-span-3">
                <CompanyDetails company={c} headingId={`co-${c.id}`} onDark={c.id === 'labayak'} />
              </div>
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}

/* ───────────────────────── Grid view ───────────────────────── */

function CompanyModal({ company, onClose }: { company: Company | null; onClose: () => void }) {
  const { t, l } = useLang();
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!company) return;
    const prev = document.activeElement as HTMLElement | null;
    getLenis()?.stop();
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      getLenis()?.start();
      document.body.style.overflow = '';
      prev?.focus();
    };
  }, [company, onClose]);

  return (
    <AnimatePresence>
      {company && (
        <motion.div className="fixed inset-0 z-[105] flex items-end justify-center bg-[rgba(4,8,24,.7)] backdrop-blur-sm sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`modal-${company.id}`}
            layoutId={`card-${company.id}`}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92svh] w-full max-w-3xl overflow-y-auto rounded-t-[32px] border border-line bg-surface p-6 shadow-2xl sm:rounded-[32px] sm:p-10"
            data-lenis-prevent
          >
            <button ref={closeRef} type="button" onClick={onClose} aria-label={t('companies.close')} className="absolute end-4 top-4 grid h-11 w-11 place-items-center rounded-full border border-line text-ink hover:border-accent">
              <Icon name="close" />
            </button>
            <Logo src={company.logo} name={l(company.name)} height={72} color={company.color} />
            <div className="mt-6">
              <CompanyDetails company={company} headingId={`modal-${company.id}`} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function GridView() {
  const { t, l } = useLang();
  const [open, setOpen] = useState<Company | null>(null);
  return (
    <div className="container mt-12">
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {companies.map((c, i) => (
          <Reveal as="li" key={c.id} delay={i * 0.06} className="h-full">
            <TiltCard className={`group h-full overflow-hidden rounded-[28px] border p-7 shadow-card ${c.id === 'labayak' ? 'border-white/10 bg-brand-deep text-white' : 'border-line bg-surface'}`}>
              <motion.div layoutId={`card-${c.id}`} className="flex h-full flex-col">
                <div aria-hidden="true" className="pointer-events-none absolute -end-16 -top-16 h-48 w-48 rounded-full blur-3xl" style={{ background: `${c.color}40` }} />
                <div className="relative flex h-24 items-center">
                  <Logo src={c.logo} name={l(c.name)} height={opticalHeight(c.logo, 1.5)} color={c.color} tone={c.id === 'labayak' ? 'light' : 'auto'} className="max-w-[220px]" />
                </div>
                <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] [:root[lang=ar]_&]:tracking-normal" style={{ color: c.id === 'labayak' ? c.color : undefined }}>
                  <span className={c.id === 'labayak' ? '' : 'text-accent-ink'}>{l(c.eyebrow)}</span>
                </p>
                <h3 className={`mt-2 font-display text-2xl font-extrabold ${c.id === 'labayak' ? 'text-white' : 'text-ink'}`}>{l(c.name)}</h3>
                <p className={`mt-3 flex-1 text-sm leading-relaxed ${c.id === 'labayak' ? 'text-white/75' : 'text-muted'}`}>{l(c.pitch)}</p>
                <ul className="mt-5 flex flex-wrap gap-1.5">
                  {c.services.slice(0, 4).map((s) => (
                    <li key={s.label.en} className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium" style={{ background: `${c.color}1f`, color: c.id === 'labayak' ? '#f3dfae' : undefined }}>
                      <Icon name={s.icon} size={13} style={{ color: c.color }} /> {l(s.label)}
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => setOpen(c)} className={`mt-6 inline-flex items-center gap-2 self-start text-sm font-semibold underline-offset-4 hover:underline ${c.id === 'labayak' ? 'text-[#E9C46A]' : 'text-accent'}`}>
                  {t('companies.details')} <span className="sr-only">— {l(c.name)}</span>
                  <Icon name="arrow" size={16} flipRtl />
                </button>
              </motion.div>
            </TiltCard>
          </Reveal>
        ))}
      </ul>
      <CompanyModal company={open} onClose={() => setOpen(null)} />
    </div>
  );
}

/* ───────────────────────── Section ───────────────────────── */

export function Companies() {
  const { t } = useLang();
  const reduced = useReducedMotion();
  const canPin = useMediaQuery('(min-width: 1024px) and (min-height: 640px)') && !reduced;
  const [view, setView] = useState<'showcase' | 'grid'>('showcase');

  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 60);
    return () => window.clearTimeout(id);
  }, [view, canPin]);

  return (
    <section id="companies" aria-labelledby="companies-title" className="relative bg-bg pt-24 md:pt-32">
      <div className="container flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <SectionHeading id="companies-title" eyebrow={t('companies.eyebrow')} title={t('companies.title')} intro={t('companies.subtitle')} />
        <div role="group" aria-label={t('companies.viewLabel')} className="inline-flex shrink-0 self-start rounded-full border border-line bg-surface p-1 md:self-auto">
          {(['showcase', 'grid'] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`relative inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors ${view === v ? 'text-white' : 'text-muted hover:text-ink'}`}
            >
              {view === v && <motion.span layoutId="view-pill" className="absolute inset-0 -z-0 rounded-full bg-brand-navy dark:bg-brand-royal" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
              <span className="relative inline-flex items-center gap-2">
                <Icon name={v === 'grid' ? 'grid' : 'layers'} size={16} />
                {v === 'grid' ? t('companies.viewGrid') : t('companies.viewShowcase')}
              </span>
            </button>
          ))}
        </div>
      </div>

      {view === 'grid' ? <GridView /> : canPin ? <PinnedShowcase /> : <StackedShowcase />}
      <div className="h-16 md:h-24" />
    </section>
  );
}
