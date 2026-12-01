import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id?: string) => void;
      remove: (id?: string) => void;
    };
  }
}

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
/** Cloudflare's always-pass test key — used only when VITE_TURNSTILE_SITE_KEY is not set. */
const TEST_SITE_KEY = '1x00000000000000000000AA';
export const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || TEST_SITE_KEY;

let loader: Promise<void> | null = null;
function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  loader ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SCRIPT_SRC;
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => {
      loader = null;
      reject(new Error('turnstile failed to load'));
    };
    document.head.appendChild(s);
  });
  return loader;
}

/** Lazy Cloudflare Turnstile widget. Calls onToken(null) when the token expires. */
export function Turnstile({ onToken, lang, theme, resetKey }: { onToken: (token: string | null) => void; lang: string; theme: 'light' | 'dark'; resetKey: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const cb = useRef(onToken);
  cb.current = onToken;

  useEffect(() => {
    let cancelled = false;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        loadScript()
          .then(() => {
            if (cancelled || !window.turnstile || !ref.current) return;
            widgetId.current = window.turnstile.render(ref.current, {
              sitekey: TURNSTILE_SITE_KEY,
              language: lang,
              theme,
              appearance: 'always',
              callback: (token: string) => cb.current(token),
              'expired-callback': () => cb.current(null),
              'error-callback': () => cb.current(null),
            });
          })
          .catch(() => cb.current(null));
      },
      { rootMargin: '300px' },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [lang, theme]);

  useEffect(() => {
    if (resetKey > 0 && widgetId.current) window.turnstile?.reset(widgetId.current);
  }, [resetKey]);

  return <div ref={ref} className="min-h-[65px]" />;
}
