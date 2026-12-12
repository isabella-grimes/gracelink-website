import { Icon } from '../components/Icon';
import { Reveal } from '../components/Reveal';
import { site } from '../data/site';
import { useLang } from '../i18n';
import { pagePath } from '../lib/page';
import { waLink } from '../lib/whatsapp';

/** Closing band: more profiles are coming; meanwhile, contact the office. */
export function MoreSoon({ showBack = false }: { showBack?: boolean }) {
  const { t, lang } = useLang();
  return (
    <section aria-labelledby="more-soon" className="bg-bg pb-24 md:pb-32">
      <div className="container">
        <Reveal className="flex flex-col items-start justify-between gap-6 rounded-[32px] border border-dashed border-line bg-surface p-6 sm:p-10 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 id="more-soon" className="font-display text-2xl font-extrabold text-ink sm:text-3xl">{t('team.moreSoon')}</h2>
            <p className="mt-2 text-muted">{t('team.moreSoonText')}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {showBack && (
              <a href={pagePath('team', lang)} className="btn-outline">
                <Icon name="users" size={18} />
                {t('team.allDepartments')}
              </a>
            )}
            <a href={`${pagePath('home', lang)}#contact`} className="btn-primary">
              <Icon name="mail" size={18} />
              {t('team.contactUs')}
            </a>
            <a href={waLink(site.primaryWhatsapp)} target="_blank" rel="noopener noreferrer" className="btn-outline" aria-label={`WhatsApp ${t('common.opensNewTab')}`}>
              <Icon name="whatsapp" size={18} />
              WhatsApp
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
