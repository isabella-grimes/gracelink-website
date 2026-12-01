import { useCallback, useSyncExternalStore } from 'react';
import { readStorage, writeStorage } from './storage';

export type Theme = 'light' | 'dark';

/**
 * One shared theme store: the `dark` class on <html> is the source of truth
 * (set before first paint by the inline script in index.html). Every component
 * that reads the theme re-renders when it changes.
 */
const listeners = new Set<() => void>();

function current(): Theme {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setTheme(next: Theme) {
  document.documentElement.classList.toggle('dark', next === 'dark');
  writeStorage('gl-theme', next);
  listeners.forEach((l) => l());
}

// Respect a stored preference if the inline script could not run
if (typeof document !== 'undefined' && readStorage('gl-theme') === 'dark') {
  document.documentElement.classList.add('dark');
}

/** Light by default (navy hero + light content sections); dark switches all content sections. */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, current, () => 'light' as Theme);
  const toggle = useCallback(() => setTheme(current() === 'dark' ? 'light' : 'dark'), []);
  return { theme, toggle };
}

/** True while dark mode is on — logos use their `-light` versions. */
export const useIsDark = () => useTheme().theme === 'dark';
