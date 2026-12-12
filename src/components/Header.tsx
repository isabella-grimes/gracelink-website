import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { groupMark } from '../data/companies';
import { useLang } from '../i18n';
import { currentPage, pagePath } from '../lib/page';
import { scrollToTarget } from '../lib/smoothScroll';
import { Icon } from './Icon';
import { LanguageToggle } from './LanguageToggle';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

export const NAV_SECTIONS = ['about', 'companies', 'iata', 'partners', 'why', 'contact'] as const;

function useActiveSection() {
  const [active, setActive] = useState<string>('');
  useEffect(() => {
    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));
        let best = '';
        let bestRatio = 0;
        visible.forEach((ratio, id) => {
          if (ratio > bestRatio) {
            best = id;
            bestRatio = ratio;
          }
        });
        setActive(best);
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: [0, 0.01, 0.5, 1] },
    );
    const observe = () => NAV_SECTIONS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    observe();
    const timer = window.setTimeout(observe, 1000);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);
  return active;
}

export function Header() {
  const { t, l, lang } = useLang();
  const onHome = currentPage === 'home';
  const homePath = pagePath('home', lang);
  const teamPath = pagePath('team', lang);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection();
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // On the home page, section links scroll in place; on other pages they go home.
  const sectionHref = (id: string) => (onHome ? `#${id}` : `${homePath}#${id}`);
  const go = (id: string) => (e: MouseEvent) => {
    if (!onHome) return;
    e.preventDefault();
    setOpen(false);
    scrollToTarget(id);
    history.replaceState(history.state, '', `${location.pathname}#${id}`);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-[60]">
      <div
        className={`mx-auto flex items-center justify-between gap-4 transition-all duration-500 ${
          scrolled
            ? 'glass mt-2 h-14 w-[calc(100%-1rem)] max-w-6xl rounded-full px-3 shadow-[0_10px_40px_-12px_rgba(0,0,0,.5)] sm:mt-3 sm:px-4'
            : 'h-[72px] w-full max-w-[1320px] px-5 md:px-8'
        }`}
      >
        <a href={onHome ? '#home' : homePath} onClick={go('home')} className="flex shrink-0 items-center gap-2 rounded-full" aria-label={l({ en: 'GraceLink Group — home', ar: 'مجموعة غريس لينك — الرئيسية' })}>
          <Logo src={groupMark} name="GraceLink Group" height={scrolled ? 36 : 46} tone="light" priority decorative className="transition-all duration-500" color="#D4A017" />
          <span className="flex flex-col leading-none" aria-hidden="true">
            <span className="font-display text-[15px] font-extrabold tracking-[0.12em] text-white">GRACELINK</span>{' '}
            <span className="mt-1 font-display text-[10px] font-bold tracking-[0.42em] text-brand-gold">GROUP</span>
          </span>
        </a>

        <nav aria-label={t('nav.primary')} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_SECTIONS.map((id) => (
              <li key={id} className="relative">
                <a
                  href={sectionHref(id)}
                  onClick={go(id)}
                  aria-current={active === id ? 'true' : undefined}
                  className={`relative block rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${active === id ? 'text-white' : 'text-white/70 hover:text-white'}`}
                >
                  {active === id && (
                    <motion.span layoutId="nav-active" className="absolute inset-0 -z-10 rounded-full bg-white/10 ring-1 ring-white/15" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                  )}
                  {t(`nav.${id}`)}
                  {active === id && <motion.span layoutId="nav-dot" className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-brand-gold" />}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={teamPath}
            aria-current={onHome ? undefined : 'page'}
            className={`hidden min-h-[40px] items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors md:inline-flex ${
              onHome ? 'border-brand-gold/60 bg-brand-gold/10 text-brand-gold hover:bg-brand-gold hover:text-brand-space' : 'border-brand-gold bg-brand-gold text-brand-space'
            }`}
          >
            <Icon name="users" size={17} />
            {t('nav.team')}
          </a>
          <LanguageToggle />
          <ThemeToggle />
          <button
            ref={menuButton}
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t('nav.closeMenu') : t('nav.menu')}
            onClick={() => setOpen((o) => !o)}
          >
            <Icon name={open ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="glass fixed inset-x-2 top-[76px] rounded-3xl p-3 shadow-2xl lg:hidden"
          >
            <nav aria-label={t('nav.primary')}>
              <ul className="grid gap-1">
                {NAV_SECTIONS.map((id, i) => (
                  <motion.li key={id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                    <a
                      ref={i === 0 ? firstLink : undefined}
                      href={sectionHref(id)}
                      onClick={go(id)}
                      aria-current={active === id ? 'true' : undefined}
                      className={`flex min-h-[48px] items-center justify-between rounded-2xl px-4 text-lg font-semibold ${active === id ? 'bg-white/10 text-brand-gold' : 'text-white'}`}
                    >
                      {t(`nav.${id}`)}
                      <Icon name="arrow" size={18} flipRtl className="opacity-60" />
                    </a>
                  </motion.li>
                ))}
                <motion.li initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * NAV_SECTIONS.length }}>
                  <a
                    href={teamPath}
                    aria-current={onHome ? undefined : 'page'}
                    className="mt-1 flex min-h-[48px] items-center justify-between rounded-2xl bg-brand-gold/15 px-4 text-lg font-semibold text-brand-gold ring-1 ring-brand-gold/40"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon name="users" size={20} />
                      {t('nav.team')}
                    </span>
                    <Icon name="arrow" size={18} flipRtl className="opacity-70" />
                  </a>
                </motion.li>
              </ul>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
