import { MotionConfig } from 'framer-motion';
import { lazy, Suspense, useEffect, useState } from 'react';
import { CustomCursor } from './components/CustomCursor';
import { Header } from './components/Header';
import { Preloader } from './components/Preloader';
import { WhatsAppFab } from './components/WhatsAppFab';
import { useLang } from './i18n';
import { ScrollTrigger } from './lib/gsap';
import { startSmoothScroll } from './lib/smoothScroll';
import { Hero } from './sections/Hero';

const BelowFold = lazy(() => import('./sections/BelowFold'));
const Footer = lazy(() => import('./sections/BelowFold').then((m) => ({ default: m.Footer })));

const posterMode = new URLSearchParams(window.location.search).has('poster');

export default function App() {
  const { t, lang } = useLang();
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => startSmoothScroll(), []);

  // Layout changes with language (RTL, font metrics) — recompute scroll triggers
  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    document.querySelector('.skip-link')!.textContent = t('skip');
    return () => window.clearTimeout(id);
  }, [lang, t]);

  // Deep links (#contact …) after first layout
  useEffect(() => {
    if (!introDone || !location.hash) return;
    const id = location.hash.slice(1);
    let tries = 0;
    const go = () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView();
      else if (tries++ < 20) window.setTimeout(go, 100);
    };
    window.setTimeout(go, 50);
  }, [introDone]);

  if (posterMode) return <Hero introDone />;

  return (
    <MotionConfig reducedMotion="user">
      <Preloader onDone={() => setIntroDone(true)} />
      <CustomCursor />
      <Header />
      <main id="main">
        <Hero introDone={introDone} />
        <Suspense fallback={<div className="h-screen bg-bg" />}>
          <BelowFold />
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
      <WhatsAppFab show={introDone} />
    </MotionConfig>
  );
}
