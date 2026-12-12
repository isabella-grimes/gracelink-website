import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import { pageSeo, seo, type Lang } from '../data/seo';
import { currentRoute, routePath } from '../lib/page';
import type { L } from '../data/site';
import { readStorage, writeStorage } from '../lib/storage';
import ar from './ar.json';
import en from './en.json';

const STORAGE_KEY = 'gl-lang';

/** URL is the source of truth (/ = English, /ar/ = Arabic); saved preference applies on the root URL only. */
function detectInitialLanguage(): Lang {
  const path = window.location.pathname;
  if (path === '/ar' || path.startsWith('/ar/')) return 'ar';
  if (!path.startsWith('/ar') && readStorage(STORAGE_KEY) === 'ar' && (path === '/' || path.startsWith('/team'))) return 'ar';
  return 'en';
}

function setMeta(selector: string, attr: string, value: string) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

/** Keep <html lang/dir>, title, description, canonical and OG tags in sync with the active language. */
function applyDocumentLanguage(lang: Lang, updateUrl: 'push' | 'replace' | 'none') {
  const m = pageSeo(currentRoute, lang);
  const root = document.documentElement;
  root.lang = m.lang;
  root.dir = m.dir;
  document.title = m.title;
  setMeta('meta[name="description"]', 'content', m.description);
  setMeta('meta[property="og:title"]', 'content', m.title);
  setMeta('meta[property="og:description"]', 'content', m.description);
  setMeta('meta[property="og:locale"]', 'content', m.locale);
  setMeta('meta[name="twitter:title"]', 'content', m.title);
  setMeta('meta[name="twitter:description"]', 'content', m.description);
  const canonical = `https://gracelinkgroup.com${m.path}`;
  setMeta('link[rel="canonical"]', 'href', canonical);
  setMeta('meta[property="og:url"]', 'content', canonical);

  if (updateUrl !== 'none') {
    const onArabicPath = window.location.pathname.startsWith('/ar');
    const wantsArabic = lang === 'ar';
    if (onArabicPath !== wantsArabic) {
      const url = routePath(currentRoute, lang) + window.location.search + window.location.hash;
      if (updateUrl === 'push') window.history.pushState({ lang }, '', url);
      else window.history.replaceState({ lang }, '', url);
    }
  }
}

const initial = detectInitialLanguage();

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ar: { translation: ar } },
  lng: initial,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  initAsync: false,
});

applyDocumentLanguage(initial, 'replace');

export function setLanguage(lang: Lang) {
  writeStorage(STORAGE_KEY, lang);
  applyDocumentLanguage(lang, 'push');
  void i18n.changeLanguage(lang);
}

// Back/forward between / and /ar/
window.addEventListener('popstate', () => {
  const lang: Lang = window.location.pathname.startsWith('/ar') ? 'ar' : 'en';
  if (lang !== i18n.language) {
    applyDocumentLanguage(lang, 'none');
    void i18n.changeLanguage(lang);
  }
});

/** Current language + a picker for bilingual data objects. */
export function useLang() {
  const { t, i18n: inst } = useTranslation();
  const lang = (inst.language === 'ar' ? 'ar' : 'en') as Lang;
  const l = (value: L) => value[lang];
  return { t, lang, l, isRTL: lang === 'ar', dir: seo[lang].dir };
}

export default i18n;
