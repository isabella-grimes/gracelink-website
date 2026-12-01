import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';
import { prefersReducedMotion } from './media';

let lenis: Lenis | null = null;

/** Lenis smooth scrolling wired into GSAP's ticker so ScrollTrigger stays in sync. */
export function startSmoothScroll(): () => void {
  if (lenis || prefersReducedMotion()) return () => {};
  lenis = new Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.4 });
  lenis.on('scroll', ScrollTrigger.update);
  const raf = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  document.documentElement.classList.add('lenis');
  return () => {
    gsap.ticker.remove(raf);
    lenis?.destroy();
    lenis = null;
  };
}

const HEADER_OFFSET = -72;

/** Scroll to an element id (or a pixel position) using Lenis when active. */
export function scrollToTarget(target: string | number, opts: { offset?: number } = {}) {
  const offset = opts.offset ?? (typeof target === 'number' ? 0 : HEADER_OFFSET);
  if (typeof target === 'string') {
    const el = document.getElementById(target.replace(/^#/, ''));
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset, duration: 1.4 });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    // Move focus for keyboard & screen-reader users without a second jump
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
    return;
  }
  if (lenis) lenis.scrollTo(target, { duration: 1.4 });
  else window.scrollTo({ top: target, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

export const getLenis = () => lenis;
