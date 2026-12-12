import { MotionConfig } from 'framer-motion';
import { useEffect } from 'react';
import { CustomCursor } from '../components/CustomCursor';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { WhatsAppFab } from '../components/WhatsAppFab';
import { useLang } from '../i18n';
import { findMember } from '../data/seo';
import { ScrollTrigger } from '../lib/gsap';
import { currentRoute } from '../lib/page';
import { scrollToTarget, startSmoothScroll } from '../lib/smoothScroll';
import { MoreSoon } from './MoreSoon';
import { Portfolio } from './Portfolio';
import { TeamHero } from './TeamHero';

export default function TeamApp() {
  const { t, lang } = useLang();
  const expert = currentRoute.page === 'member' ? findMember(currentRoute.memberId) : undefined;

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
        {expert ? <Portfolio member={expert.member} department={expert.department} intro /> : <TeamHero />}
        <MoreSoon showBack={!!expert} />
      </main>
      <Footer />
      <WhatsAppFab show />
    </MotionConfig>
  );
}
