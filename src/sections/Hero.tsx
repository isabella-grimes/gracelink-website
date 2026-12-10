import { assetUrl } from '../lib/assets';
import { motion } from 'framer-motion';
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { site } from '../data/site';
import { Icon } from '../components/Icon';
import { Magnetic } from '../components/MagneticButton';
import { useLang } from '../i18n';
import { globeLayout, POSTER_GLOBE_FRACTION } from '../lib/globeLayout';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { heroState, onGlobeReady } from '../lib/heroState';
import { hasWebGL, isCoarsePointer, useReducedMotion } from '../lib/media';
import { scrollToTarget } from '../lib/smoothScroll';
import { waLink } from '../lib/whatsapp';

const GlobeCanvas = lazy(() => import('../three/GlobeCanvas'));

const posterMode = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('poster');

export function Hero({ introDone }: { introDone: boolean }) {
  const { t, isRTL, lang } = useLang();
  const reduced = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const poster = useRef<HTMLImageElement>(null);
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const [load, setLoad] = useState(posterMode);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const webgl = useMemo(hasWebGL, []);
  const layout = globeLayout(size.w, size.h, isRTL);
  // 0.4% smaller than the static shell's copy: an equal-or-larger image painted later
  // would be counted as a new (late) Largest Contentful Paint. Invisible at this scale.
  const posterSize = ((layout.dFrac * size.h) / POSTER_GLOBE_FRACTION) * 0.996;

  // Track the sticky viewport size (svh on mobile)
  useLayoutEffect(() => {
    const el = sticky.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Load three.js only after first paint. Desktop: when the main thread is idle.
  // Phones / touch devices: on the first interaction (the poster is a
  // pixel-identical stand-in), keeping start-up fast on mid-range hardware.
  useEffect(() => {
    if (!webgl || load) return;
    let idleId = 0;
    const go = () => setLoad(true);
    const events = ['pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown', 'mousemove'] as const;
    if (isCoarsePointer() || window.innerWidth < 768) {
      events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
      return () => events.forEach((e) => window.removeEventListener(e, go));
    }
    const start = () => {
      const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 250));
      idleId = ric(go, { timeout: 2000 }) as number;
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      window.cancelIdleCallback?.(idleId);
    };
  }, [webgl, load]);

  useEffect(() => onGlobeReady(() => setReady(true)), []);

  // Retire the static HTML shell (index.html) once our own poster has decoded
  useEffect(() => {
    const shell = document.getElementById('gl-shell');
    if (!shell) return;
    const img = poster.current;
    const remove = () => {
      shell.style.opacity = '0';
      window.setTimeout(() => shell.remove(), 450);
    };
    if (img) img.decode().then(remove, remove);
    else remove();
  }, []);

  useEffect(() => {
    if (!posterMode) return;
    document.documentElement.style.background = 'transparent';
    document.body.style.background = 'transparent';
  }, []);

  // Pause rendering when the hero is off-screen or the tab is hidden
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let onScreen = true;
    const update = () => setActive(onScreen && document.visibilityState === 'visible');
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      heroState.visible = onScreen;
      update();
    });
    io.observe(el);
    document.addEventListener('visibilitychange', update);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  // Scroll: fly to Saudi Arabia, then shrink into the corner; overlay text drifts away
  useGSAP(
    () => {
      if (!section.current) return;
      const st = ScrollTrigger.create({
        trigger: section.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          heroState.progress = self.progress;
        },
      });
      if (!reduced && text.current) {
        gsap.to(text.current, {
          y: -80,
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: section.current, start: 'top top', end: '28% top', scrub: true },
        });
      }
      if (poster.current) {
        gsap.to(poster.current, {
          scale: 0.35,
          xPercent: isRTL ? -60 : 60,
          yPercent: -55,
          ease: 'none',
          scrollTrigger: { trigger: section.current, start: 'top top', end: 'bottom bottom', scrub: true },
        });
      }
      return () => st.kill();
    },
    { scope: section, dependencies: [reduced, isRTL], revertOnUpdate: true },
  );

  const contactHref = waLink(site.primaryWhatsapp, lang === 'ar' ? 'السلام عليكم، أرغب في التواصل مع مجموعة غريس لينك.' : 'Hello GraceLink Group, I would like to get in touch.');

  const enter = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 26 },
          animate: introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 },
          transition: { duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] },
        };

  if (posterMode) {
    // Bare globe on a transparent background — used by scripts/generate-images.mjs
    return (
      <div className="fixed inset-0 bg-transparent">
        <Suspense fallback={null}>
          <GlobeCanvas active rtl={false} reducedMotion poster />
        </Suspense>
      </div>
    );
  }

  return (
    <section ref={section} id="home" aria-labelledby="hero-title" className="relative h-[220svh] md:h-[230vh]">
      <div ref={sticky} className="space-bg sticky top-0 h-svh overflow-hidden text-white">
        {/* Static globe image = LCP element, replaced by the live globe once it renders */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 transition-opacity duration-700" style={{ opacity: ready ? 0 : 1, visibility: ready ? 'hidden' : 'visible' }}>
          <img
            ref={poster}
            src={assetUrl('globe-poster.webp')}
            alt=""
            width={1024}
            height={1024}
            decoding="async"
            {...({ fetchpriority: 'high' } as Record<string, string>)}
            className="absolute max-w-none select-none"
            style={{
              left: layout.cx * size.w - posterSize / 2,
              top: layout.cy * size.h - posterSize / 2,
              width: posterSize,
              height: posterSize,
            }}
          />
        </div>

        {load && webgl && (
          <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}>
            <Suspense fallback={null}>
              <GlobeCanvas active={active} rtl={isRTL} reducedMotion={reduced} />
            </Suspense>
          </div>
        )}

        {/* readability gradients */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060b22] via-[#060b22]/30 to-transparent md:bg-gradient-to-r md:from-[#060b22]/85 md:via-[#060b22]/25 md:to-transparent rtl:md:bg-gradient-to-l" />

        <div ref={text} className="pointer-events-none relative z-20 flex h-full items-end pb-24 md:items-center md:pb-0">
          <div className="container">
            <div className="max-w-2xl">
              <motion.p {...enter(0.05)} className="eyebrow !text-brand-gold">
                {t('hero.eyebrow')}
              </motion.p>
              <motion.h1 {...enter(0.15)} id="hero-title" className="mt-4 font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl xl:text-[5.5rem]">
                <span className="bg-gradient-to-br from-white via-white to-[#c9d6ff] bg-clip-text text-transparent">{t('hero.title')}</span>
              </motion.h1>
              <motion.p {...enter(0.3)} className="mt-5 max-w-xl text-lg leading-relaxed text-white/80 sm:text-xl">
                {t('hero.subtitle')}
              </motion.p>
              <motion.div {...enter(0.45)} className="pointer-events-auto mt-8 flex flex-wrap gap-3">
                <Magnetic>
                  <a
                    href="#companies"
                    className="btn-gold"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToTarget('companies');
                    }}
                  >
                    {t('hero.ctaExplore')} <Icon name="arrow" size={18} flipRtl />
                  </a>
                </Magnetic>
                <Magnetic>
                  <a href={contactHref} target="_blank" rel="noopener noreferrer" className="btn-ghost" aria-label={`${t('hero.ctaContact')} — WhatsApp ${t('common.opensNewTab')}`}>
                    <Icon name="whatsapp" size={18} /> {t('hero.ctaContact')}
                  </a>
                </Magnetic>
              </motion.div>
              {webgl && (
                <motion.p {...enter(0.6)} className="mt-6 flex items-center gap-2 text-sm text-white/70">
                  <Icon name="globe" size={16} /> {isCoarsePointer() ? t('hero.hintTouch') : t('hero.hint')}
                </motion.p>
              )}
            </div>
          </div>
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute bottom-6 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs uppercase tracking-[0.3em] text-white/60 md:flex">
          {t('hero.scroll')}
          <span className="relative h-10 w-px overflow-hidden bg-white/20">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollhint_1.6s_ease-in-out_infinite] bg-brand-gold" />
          </span>
        </div>
      </div>
    </section>
  );
}
