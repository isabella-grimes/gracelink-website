import { useEffect, useRef } from 'react';
import { useFinePointer, useReducedMotion } from '../lib/media';

const INTERACTIVE = 'a, button, [role="button"], [data-cursor], summary, label, select';

/** Gold dot + trailing ring; the ring grows over clickable elements. Desktop only. */
export function CustomCursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const enabled = fine && !reduced;

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add('has-custom-cursor');
    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let hover = false;
    let visible = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        rx = mx;
        ry = my;
        dot.current?.style.setProperty('opacity', '1');
        ring.current?.style.setProperty('opacity', '1');
      }
      const target = e.target as Element | null;
      const overText = !!target?.closest('input, textarea');
      hover = !!target?.closest(INTERACTIVE);
      ring.current?.style.setProperty('opacity', overText ? '0' : '1');
      dot.current?.style.setProperty('opacity', overText ? '0' : '1');
    };
    const onLeave = () => {
      visible = false;
      dot.current?.style.setProperty('opacity', '0');
      ring.current?.style.setProperty('opacity', '0');
    };
    const tick = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      if (dot.current) dot.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${hover ? 1.9 : 1})`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(tick);
    return () => {
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[120]">
      <div ref={dot} className="fixed left-0 top-0 h-2 w-2 rounded-full bg-brand-gold opacity-0 transition-opacity" />
      <div
        ref={ring}
        className="fixed left-0 top-0 h-9 w-9 rounded-full border border-brand-gold/80 opacity-0 transition-opacity duration-200"
      />
    </div>
  );
}
