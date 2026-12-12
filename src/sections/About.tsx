import { Counter } from '../components/Counter';
import { Icon } from '../components/Icon';
import { Ph } from '../components/Placeholder';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SplitText';
import { Timeline } from '../components/Timeline';
import { companies } from '../data/companies';
import { isPlaceholder, site } from '../data/site';
import { useLang } from '../i18n';
import { pagePath } from '../lib/page';

export function About() {
  const { t, lang } = useLang();
  const clients = Number(site.clients.replace(/[^\d]/g, ''));
  const stats = [
    { key: 'years', value: <Counter to={site.years} suffix="+" /> },
    { key: 'companies', value: <Counter to={companies.length} /> },
    { key: 'clients', value: isPlaceholder(site.clients) || !clients ? <Ph value={site.clients} className="!text-[0.38em] !align-middle" /> : <Counter to={clients} suffix="+" compact={clients >= 10000} /> },
    { key: 'iata', value: <span className="inline-flex items-center gap-2">IATA <Icon name="shield" size={30} className="text-brand-green" /></span> },
  ];

  return (
    <section id="about" aria-labelledby="about-title" className="section relative z-10 -mt-[38svh] rounded-t-[36px] bg-bg shadow-[0_-30px_60px_-30px_rgba(0,0,0,.45)] md:rounded-t-[56px]">
      <div className="container">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <SectionHeading id="about-title" eyebrow={t('about.eyebrow')} title={t('about.title')} />
            <Reveal className="mt-6 space-y-5 text-lg leading-relaxed text-muted">
              <p>{t('about.p1')}</p>
              <p>{t('about.p2')}</p>
            </Reveal>
            <Reveal delay={0.1} className="mt-8">
              <a href={pagePath('team', lang)} className="btn-primary group">
                <Icon name="users" size={18} />
                {t('about.teamCta')}
                <Icon name="arrow" size={18} flipRtl className="transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </a>
            </Reveal>
          </div>
          <dl className="grid grid-cols-2 gap-4 self-end lg:col-span-5">
            {stats.map((s, i) => (
              <Reveal key={s.key} delay={i * 0.08} className="flex flex-col rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-6">
                <dt className="order-2 mt-2 text-sm font-medium text-muted">{t(`about.counters.${s.key}`)}</dt>
                <dd className="order-1 font-display text-4xl font-extrabold text-ink sm:text-5xl">
                  <span dir="ltr" className="inline-block">{s.value}</span>
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>

        <div className="mt-20 md:mt-28">
          <Timeline />
        </div>
      </div>
    </section>
  );
}
