import type { Lang } from '../data/seo';

/** The site has two pages, each in two languages: / · /ar/ and /team/ · /ar/team/. */
export type Page = 'home' | 'team';

export function pageFromPath(pathname: string): Page {
  return /^\/(ar\/)?team(\/|$)/.test(pathname) ? 'team' : 'home';
}

/** Page this document is (fixed for the lifetime of the document). */
const loc = (globalThis as { location?: { pathname: string } }).location;
export const currentPage: Page = loc ? pageFromPath(loc.pathname) : 'home';

export function pagePath(page: Page, lang: Lang): string {
  const base = page === 'team' ? '/team/' : '/';
  return lang === 'ar' ? `/ar${base}` : base;
}
