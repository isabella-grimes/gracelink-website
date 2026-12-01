import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/media';

/** Counts up from 0 when scrolled into view. */
export function Counter({ to, prefix = '', suffix = '', duration = 1.8, compact = false }: { to: number; prefix?: string; suffix?: string; duration?: number; compact?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      setValue(to);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / (duration * 1000));
          const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
          setValue(Math.round(to * eased));
          if (t < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {compact ? new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: value < to ? 1 : 0 }).format(value) : value.toLocaleString('en-US')}
      {suffix}
    </span>
  );
}
