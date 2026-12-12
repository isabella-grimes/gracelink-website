import type { Lang } from '../data/seo';

/**
 * Pages (each also in Arabic under /ar/):
 *   /                 home
 *   /team/            Our Team — list of departments
 *   /team/<member>/   one expert's profile page
 */
export type Page = 'home' | 'team' | 'member';
export interface Route {
  page: Page;
  memberId?: string;
}

export function routeFromPath(pathname: string): Route {
  const path = pathname.replace(/^\/ar(?=\/|$)/, '') || '/';
  const m = path.match(/^\/team(?:\/([a-z0-9-]+))?\/?(?:index\.html)?$/);
  if (!m) return { page: 'home' };
  return m[1] && m[1] !== 'index.html' ? { page: 'member', memberId: m[1] } : { page: 'team' };
}

/** Route of this document (fixed for the lifetime of the document). */
const loc = (globalThis as { location?: { pathname: string } }).location;
export const currentRoute: Route = loc ? routeFromPath(loc.pathname) : { page: 'home' };
export const currentPage: Page = currentRoute.page;

export function routePath(route: Route, lang: Lang): string {
  const base = route.page === 'member' ? `/team/${route.memberId}/` : route.page === 'team' ? '/team/' : '/';
  return lang === 'ar' ? `/ar${base}` : base;
}

export const pagePath = (page: 'home' | 'team', lang: Lang) => routePath({ page }, lang);
export const memberPath = (memberId: string, lang: Lang) => routePath({ page: 'member', memberId }, lang);
