import { MotionConfig } from 'framer-motion';
import { useEffect } from 'react';
import { CustomCursor } from '../components/CustomCursor';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { WhatsAppFab } from '../components/WhatsAppFab';
import { departments } from '../data/team';
import { useLang } from '../i18n';
import { ScrollTrigger } from '../lib/gsap';
import { scrollToTarget, startSmoothScroll } from '../lib/smoothScroll';
import { MoreSoon } from './MoreSoon';
import { Portfolio } from './Portfolio';
import { TeamHero } from './TeamHero';

export default function TeamApp() {
  const { t, lang } = useLang();

  useEffect(() => startSmoothScroll(), []);

  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    document.querySelector('.skip-link')!.textContent = t('skip');
    return () => window.clearTimeout(id);
  }, [lang, t]);

  // Deep links (#muhammad-aakash, #dept-travel) once the page has laid out
  useEffect(() => {
    if (!location.hash) return;
    const id = window.setTimeout(() => scrollToTarget(location.hash.slice(1)), 300);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <CustomCursor />
      <Header />
      <main id="main">
        <TeamHero />
        {departments
          .filter((d) => d.members.length > 0)
          .map((d) => (
            <section key={d.id} id={`dept-${d.id}`} aria-label={d.name[lang]}>
              {d.members.map((m) => (
                <Portfolio key={m.id} member={m} department={d} />
              ))}
            </section>
          ))}
        <MoreSoon />
      </main>
      <Footer />
      <WhatsAppFab show />
    </MotionConfig>
  );
}
