import { setLanguage, useLang } from '../i18n';
import { currentRoute, routePath } from '../lib/page';

/** Crawlable link to the other language; switches in place without a reload. */
export function LanguageToggle({ className = '' }: { className?: string }) {
  const { t, lang } = useLang();
  const other = lang === 'en' ? 'ar' : 'en';
  return (
    <a
      href={routePath(currentRoute, other)}
      hrefLang={other}
      lang={other}
      aria-label={t('nav.switchToLabel')}
      onClick={(e) => {
        e.preventDefault();
        setLanguage(other);
      }}
      className={`inline-flex min-h-[40px] items-center justify-center rounded-full border border-white/20 px-4 text-sm font-semibold text-white transition-colors hover:border-brand-gold hover:text-brand-gold ${className}`}
      style={{ fontFamily: other === 'ar' ? 'Tajawal, sans-serif' : '"Inter Variable", sans-serif' }}
    >
      {t('nav.switchTo')}
    </a>
  );
}
