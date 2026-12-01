import { useCallback, useEffect, useState } from 'react';
import { readStorage, writeStorage } from './storage';

export type Theme = 'light' | 'dark';

/** Light by default (navy hero + light content sections); dark toggles all content sections. */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() =>
    document.documentElement.classList.contains('dark') || readStorage('gl-theme') === 'dark' ? 'dark' : 'light',
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    const meta = document.querySelector('meta[name="theme-color"]');
    meta?.setAttribute('content', '#060B22');
  }, [theme]);

  const toggle = useCallback(() => {
    setThemeState((prev) => {
      const next: Theme = prev === 'dark' ? 'light' : 'dark';
      writeStorage('gl-theme', next);
      return next;
    });
  }, []);

  return { theme, toggle };
}
