import { companies, groupLogo } from '../data/companies';
import { isPlaceholder, site } from '../data/site';
import { useLang } from '../i18n';
import { opticalHeight } from '../lib/assets';
import { currentPage, pagePath } from '../lib/page';
import { scrollToTarget } from '../lib/smoothScroll';
import { NAV_SECTIONS } from './Header';
import { Icon } from './Icon';
import { FooterBadges } from './FooterBadges';
import { Logo } from './Logo';
import { Ph } from './Placeholder';
import { SocialIcon } from './SocialIcon';

export function Footer() {
  const { t, l, lang } = useLang();
  const socials = site.social.filter((s) => !isPlaceholder(s.url));

  return (
    <footer className="on-dark relative overflow-hidden bg-brand-space text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(800px_400px_at_80%_0%,rgba(30,91,216,.25),transparent_60%)]" />
      <div className="container relative py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo src={groupLogo} name="GraceLink Group" height={132} tone="light" color="#D4A017" />
            <p className="mt-5 max-w-sm font-display text-lg font-semibold text-white/90">{l(site.tagline)}</p>
            {socials.length > 0 && (
              <div className="mt-6">
                <p className="text-sm text-white/70">{t('footer.social')}</p>
                <ul className="mt-3 flex gap-2">
                  {socials.map((s) => (
                    <li key={s.platform}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.platform} ${t('common.opensNewTab')}`} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-brand-gold hover:text-brand-gold">
                        <SocialIcon platform={s.platform} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <nav className="md:col-span-3" aria-label={t('footer.quickLinks')}>
            <p className="font-display text-sm font-bold uppercase tracking-[0.16em] text-brand-gold [:root[lang=ar]_&]:tracking-normal">{t('footer.quickLinks')}</p>
            <ul className="mt-4 space-y-2.5">
              {NAV_SECTIONS.map((id) => (
                <li key={id}>
                  <a
                    href={currentPage === 'home' ? `#${id}` : `${pagePath('home', lang)}#${id}`}
                    onClick={(e) => {
                      if (currentPage !== 'home') return;
                      e.preventDefault();
                      scrollToTarget(id);
                    }}
                    className="text-white/75 transition-colors hover:text-white"
                  >
                    {t(`nav.${id}`)}
                  </a>
                </li>
              ))}
              <li>
                <a href={pagePath('team', lang)} className="font-semibold text-brand-gold transition-colors hover:text-white">
                  {t('nav.team')}
                </a>
              </li>
            </ul>
          </nav>

          <div className="md:col-span-4">
            <p className="font-display text-sm font-bold uppercase tracking-[0.16em] text-brand-gold [:root[lang=ar]_&]:tracking-normal">{t('footer.contact')}</p>
            <ul className="mt-4 space-y-4 text-white/80">
              {site.offices.map((office) => (
                <li key={office.id}>
                  <p className="text-sm font-semibold text-white">{l(office.name)}</p>
                  <ul className="mt-1.5 space-y-1.5">
                    {office.lines.map((p) => (
                      <li key={p.tel}>
                        <a href={`tel:${p.tel}`} className="inline-flex items-center gap-2 text-sm hover:text-white" aria-label={`${p.display} — ${l(p.label)}`}>
                          <Icon name="phone" size={14} /> <bdi dir="ltr">{p.display}</bdi>
                        </a>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
              <li className="flex items-start gap-2 text-sm">
                <Icon name="pin" size={16} className="mt-1" />
                <span>
                  <Ph value={l(site.address.street)} />, {l(site.address.city)}
                </span>
              </li>
            </ul>
          </div>
        </div>


        <div className="mt-14 border-t border-white/10 pt-8">
          <p className="font-display text-sm font-bold uppercase tracking-[0.16em] text-brand-gold [:root[lang=ar]_&]:tracking-normal">{t('footer.companies')}</p>
          <ul className="-mx-5 mt-5 flex snap-x scroll-px-5 items-center gap-x-8 overflow-x-auto px-5 pb-2 md:mx-0 md:scroll-px-0 md:gap-x-12 md:overflow-visible md:px-0 outline-none focus-visible:ring-2 focus-visible:ring-brand-gold" aria-label={t('footer.companies')} tabIndex={0}>
            {companies.map((c) => (
              <li key={c.id} className="shrink-0 snap-start">
                <Logo src={c.logo} name={l(c.name)} height={opticalHeight(c.logo, 0.9, { light: true })} tone="light" color={c.color} />
              </li>
            ))}
          </ul>
        </div>
        <FooterBadges />
        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-white/70 md:flex-row md:items-center md:justify-between">
          <p>{t('footer.rights')}</p>
          <p className="flex flex-wrap gap-x-6 gap-y-1">
            <span>
              {t('footer.cr')}: <Ph value={site.crNumber} />
            </span>
            <span>
              {t('footer.vat')}: <Ph value={site.vatNumber} />
            </span>
            {site.iata.map((a) => (
              <span key={a.id}>
                {t(a.id === 'travel' ? 'footer.iataTravel' : 'footer.iataCargo')}: <span dir="ltr">{a.code}</span>
              </span>
            ))}
          </p>
          <button type="button" onClick={() => scrollToTarget(0)} className="inline-flex items-center gap-2 self-start rounded-full border border-white/15 px-4 py-2 hover:border-brand-gold hover:text-brand-gold md:self-auto">
            <Icon name="arrow" size={16} className="-rotate-90" /> {t('footer.backToTop')}
          </button>
        </div>
      </div>
    </footer>
  );
}
