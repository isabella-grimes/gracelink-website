import { motion } from 'framer-motion';
import { Counter } from '../components/Counter';
import { Icon } from '../components/Icon';
import { PhoneLine } from '../components/PhoneLine';
import { SectionHeading } from '../components/SplitText';
import { officeCountries, totalOffices } from '../data/offices';
import { site } from '../data/site';
import { useLang } from '../i18n';
import { useReducedMotion } from '../lib/media';

/** GraceLink Travel & Tourism offices worldwide (data: src/data/offices.ts). */
export function Offices() {
  const { t, l } = useLang();
  const reduced = useReducedMotion();
  const countries = officeCountries.length;

  return (
    <section id="offices" aria-labelledby="offices-title" className="on-dark space-bg relative overflow-hidden py-24 text-white md:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute -end-40 top-1/2 h-[520px] w-[520px] -translate-y-1/2 rounded-full border border-white/5" />
      <div aria-hidden="true" className="pointer-events-none absolute -end-20 top-1/2 h-[360px] w-[360px] -translate-y-1/2 rounded-full border border-dashed border-brand-gold/15" />
      <div className="container relative grid items-center gap-14 xl:grid-cols-12">
        <div className="xl:col-span-4">
          <SectionHeading id="offices-title" tone="light" eyebrow={t('offices.eyebrow')} title={t('offices.title')} intro={t('offices.subtitle', { total: totalOffices, countries })} />
          <dl className="mt-10 flex gap-10">
            <div className="flex flex-col">
              <dt className="order-2 mt-1 text-sm text-white/70">{t('offices.total')}</dt>
              <dd className="order-1 font-display text-5xl font-extrabold text-brand-gold">
                <Counter to={totalOffices} />
              </dd>
            </div>
            <div className="flex flex-col">
              <dt className="order-2 mt-1 text-sm text-white/70">{t('offices.countries')}</dt>
              <dd className="order-1 font-display text-5xl font-extrabold text-brand-gold">
                <Counter to={countries} />
              </dd>
            </div>
          </dl>
        </div>

        <ul className="grid gap-5 md:grid-cols-3 xl:col-span-8">
          {officeCountries.map((c, i) => (
            <motion.li
              key={c.id}
              className="h-full"
              initial={reduced ? false : { opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 0.7, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
            >
              <article className="glass relative flex h-full flex-col rounded-[28px] p-6">
                <div className="flex items-center justify-between gap-3">
                  <span
                    className="grid h-12 w-12 place-items-center rounded-full border-2 font-display text-sm font-extrabold tracking-wider"
                    style={{ borderColor: c.color, color: c.color, boxShadow: `0 0 24px -6px ${c.color}` }}
                    aria-hidden="true"
                  >
                    {c.code}
                  </span>
                  <Icon name="pin" size={18} className="text-white/40" />
                </div>
                <h3 className="mt-5 font-display text-lg font-bold leading-snug">{l(c.country)}</h3>
                <p className="mt-1 text-sm text-white/70">{l(c.brand)}</p>
                {/* fixed-height note slot so the office counts line up across cards */}
                <p className="mt-2 min-h-[2.6rem] text-xs font-semibold uppercase leading-snug tracking-[0.12em] text-brand-gold [:root[lang=ar]_&]:text-sm [:root[lang=ar]_&]:tracking-normal">
                  {c.note ? l(c.note) : null}
                </p>
                <p className="mt-4 flex items-baseline gap-2">
                  <span className="font-display text-5xl font-extrabold" style={{ color: c.color }}>
                    <Counter to={c.offices} />
                  </span>
                  <span className="text-sm font-semibold text-white/80">{t('offices.offices', { count: c.offices })}</span>
                </p>
                {c.contacts && (
                  <div className="mt-auto space-y-3 border-t border-white/10 pt-4 [&:not(:first-child)]:mt-5">
                    {(site.offices.find((o) => o.id === c.contacts)?.lines ?? []).slice(0, c.contactLimit ?? 99).map((line) => (
                      <PhoneLine key={line.tel} line={line} onDark compact />
                    ))}
                  </div>
                )}
              </article>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
