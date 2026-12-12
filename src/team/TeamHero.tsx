import { motion } from 'framer-motion';
import { Icon } from '../components/Icon';
import { Logo } from '../components/Logo';
import { SplitText } from '../components/SplitText';
import { companyById } from '../data/companies';
import { departments } from '../data/team';
import { useLang } from '../i18n';
import { assetUrl, opticalHeight } from '../lib/assets';
import { memberPath } from '../lib/page';

/** Page intro + the list of departments (cards link to each department's profiles). */
export function TeamHero() {
  const { t, l, lang } = useLang();

  return (
    <section aria-labelledby="team-title" className="relative overflow-hidden bg-brand-space pb-20 pt-32 text-white md:pb-28 md:pt-40">
      {/* Backdrop: deep-space gradient, slowly turning gold orbits */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(1100px_600px_at_80%_10%,rgba(30,91,216,.32),transparent_60%),radial-gradient(800px_500px_at_0%_100%,rgba(212,160,23,.12),transparent_60%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -end-40 -top-40 h-[640px] w-[640px] motion-safe:animate-[spin_80s_linear_infinite]">
        <div className="absolute inset-0 rounded-full border border-dashed border-brand-gold/25" />
        <div className="absolute inset-16 rounded-full border border-white/10" />
        <span className="absolute start-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-gold shadow-glow" />
      </div>

      <div className="container relative">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-brand-gold/10 px-4 py-1.5 font-display text-xs font-bold uppercase tracking-[0.22em] text-brand-gold [:root[lang=ar]_&]:tracking-normal"
        >
          <Icon name="users" size={15} />
          {t('team.eyebrow')}
        </motion.p>
        <SplitText id="team-title" as="h1" immediate delay={0.1} text={t('team.title')} className="mt-5 max-w-4xl font-display text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-7xl" />
        {/* Painted immediately (no fade) — it is the page's largest text block */}
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75">{t('team.subtitle')}</p>

        <h2 className="mt-14 font-display text-sm font-bold uppercase tracking-[0.2em] text-white/60 [:root[lang=ar]_&]:tracking-normal md:mt-20">{t('team.departments')}</h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {departments.map((d, i) => {
            const c = companyById(d.companyId);
            const live = d.members.length > 0;
            // One expert: the whole card opens their page. Several: each name is its own link.
            const single = d.members.length === 1 ? memberPath(d.members[0].id, lang) : null;
            const body = (
              <>
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 rounded-t-3xl" style={{ background: `linear-gradient(90deg, ${c.color}, ${c.accent})` }} />
                <div className="flex h-16 items-center">
                  <Logo src={c.logo} name={l(c.name)} height={Math.min(64, opticalHeight(c.logo, 1, { light: true }))} tone="light" decorative color={c.color} />
                </div>
                <h3 className="mt-5 font-display text-lg font-bold leading-snug">{l(d.name)}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-white/65">{l(d.intro)}</p>
                {live ? (
                  <span className="mt-5 grid min-w-0 grid-cols-1 gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-white/50 [:root[lang=ar]_&]:tracking-normal">{t('team.members', { count: d.members.length })}</span>
                    {d.members.map((m) => {
                      const row = (
                        <>
                          <img src={assetUrl(`${m.photoDir}/f${String(m.restFrame).padStart(2, '0')}.webp`)} alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-full object-cover object-top ring-2 ring-brand-gold" />
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-bold leading-tight text-white">{l(m.name)}</span>
                            <span className="mt-0.5 block text-xs leading-tight text-brand-gold">{l(m.role)}</span>
                          </span>
                          <Icon name="arrow" size={18} flipRtl className="shrink-0 text-brand-gold transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                        </>
                      );
                      return single ? (
                        <span key={m.id} className="flex min-w-0 items-center gap-2.5 rounded-2xl bg-white/[0.06] p-2">{row}</span>
                      ) : (
                        <a key={m.id} href={memberPath(m.id, lang)} className="group/m flex min-w-0 items-center gap-2.5 rounded-2xl bg-white/[0.06] p-2 hover:bg-white/10">{row}</a>
                      );
                    })}
                    {single && <span className="mt-1 text-sm font-semibold text-brand-gold">{t('team.viewProfile')}</span>}
                  </span>
                ) : (
                  <span className="mt-5 inline-flex items-center gap-2 self-start rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-white/55">
                    <Icon name="clock" size={14} />
                    {t('team.soon')}
                  </span>
                )}
              </>
            );
            const cls = 'group relative flex h-full flex-col rounded-3xl border p-5 transition-[border-color,background-color,transform] duration-300';
            return (
              <motion.li key={d.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.55 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}>
                {single ? (
                  <a href={single} className={`${cls} border-brand-gold/50 bg-white/[0.07] hover:-translate-y-1 hover:border-brand-gold hover:bg-white/10`}>
                    {body}
                  </a>
                ) : (
                  <div className={`${cls} ${live ? 'border-brand-gold/50 bg-white/[0.07]' : 'border-white/10 bg-white/[0.03]'}`}>{body}</div>
                )}
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
