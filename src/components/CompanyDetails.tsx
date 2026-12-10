import { motion } from 'framer-motion';
import type { Company } from '../data/companies';
import { partnerById } from '../data/partners';
import { isPlaceholder } from '../data/site';
import { useLang } from '../i18n';
import { useReducedMotion } from '../lib/media';
import { waLink } from '../lib/whatsapp';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { Magnetic } from './MagneticButton';

interface Props {
  company: Company;
  /** panel = desktop showcase (compact), full = stacked/mobile & modal */
  variant?: 'panel' | 'full';
  /** Render the h3 with this id (for aria-labelledby) */
  headingId?: string;
  showLogo?: boolean;
  onDark?: boolean;
}

const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

/** Everything about one company: pitch, services, extras and CTAs. */
export function CompanyDetails({ company: c, variant = 'full', headingId, showLogo = false, onDark = false }: Props) {
  const { t, l } = useLang();
  const reduced = useReducedMotion();
  const compact = variant === 'panel';
  const text = onDark ? 'text-white' : 'text-ink';
  const muted = onDark ? 'text-white/75' : 'text-muted';
  const chip = onDark ? 'border-white/15 bg-white/5 text-white' : 'border-line bg-surface text-ink';

  return (
    <motion.div
      variants={{ hidden: {}, show: { transition: { staggerChildren: reduced ? 0 : 0.06 } } }}
      initial={reduced ? false : 'hidden'}
      animate="show"
      className={`flex flex-col gap-5 ${compact ? '[@media(max-height:780px)]:gap-3' : ''}`}
    >
      {showLogo && (
        <motion.div variants={item} className="mb-1">
          <Logo src={c.logo} name={l(c.name)} height={compact ? 64 : 72} color={c.color} tone={onDark ? 'light' : 'auto'} />
        </motion.div>
      )}
      <motion.div variants={item}>
        <p className="text-xs font-bold uppercase tracking-[0.2em] [:root[lang=ar]_&]:text-sm [:root[lang=ar]_&]:tracking-normal" style={{ color: onDark ? c.color : undefined }}>
          <span className={onDark ? '' : 'text-accent-ink'}>{l(c.eyebrow)}</span>
        </p>
        <h3 id={headingId} className={`mt-2 font-display font-extrabold leading-tight ${text} ${compact ? 'text-3xl xl:text-4xl' : 'text-3xl sm:text-4xl'}`}>
          {l(c.name)}
        </h3>
        {c.tagline && <p className={`mt-2 font-display text-lg italic ${onDark ? 'text-[#E9C46A]' : 'text-accent-ink'}`}>{l(c.tagline)}</p>}
        <p className={`mt-3 max-w-xl leading-relaxed ${muted} ${compact ? 'text-base' : 'text-lg'}`}>{l(c.pitch)}</p>
      </motion.div>

      {c.stats && (
        <motion.dl variants={item} className="grid grid-cols-3 gap-3">
          {c.stats.map((s) => (
            <div key={s.value} className={`flex flex-col rounded-2xl border p-3 ${compact ? '[@media(max-height:780px)]:py-2' : ''} ${chip}`}>
              <dt className={`order-2 text-xs leading-snug ${muted}`}>{l(s.label)}</dt>
              <dd className="order-1 font-display text-2xl font-extrabold" style={{ color: c.color }} dir="ltr">
                {s.value}
              </dd>
            </div>
          ))}
        </motion.dl>
      )}

      {c.serviceGroups && !compact ? (
        <motion.div variants={item} className="grid gap-4 sm:grid-cols-2">
          {c.serviceGroups.map((g) => (
            <div key={g.title.en} className={`rounded-2xl border p-4 sm:[&:nth-child(odd):last-child]:col-span-2 ${chip}`}>
              <p className="flex items-center gap-2 font-semibold">
                {g.icon && <Icon name={g.icon} size={18} style={{ color: c.color }} />} {l(g.title)}
              </p>
              <ul className={`mt-2 space-y-1 text-sm ${muted}`}>
                {g.items.map((it) => (
                  <li key={it.en} className="flex gap-2">
                    <span aria-hidden="true" style={{ color: c.color }}>•</span>
                    {l(it)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </motion.div>
      ) : c.serviceGroups && compact ? (
        <motion.div variants={item} className="grid grid-cols-2 gap-x-6 gap-y-3">
          {c.serviceGroups.map((g) => (
            <div key={g.title.en} className="[&:nth-child(odd):last-child]:col-span-2">
              <p className={`flex items-center gap-2 text-sm font-semibold ${text}`}>
                {g.icon && <Icon name={g.icon} size={16} style={{ color: c.color }} />} {l(g.title)}
              </p>
              <p className={`mt-1 text-[13px] leading-snug ${muted}`}>{g.items.map((it) => l(it)).join(' · ')}</p>
            </div>
          ))}
        </motion.div>
      ) : (
        <motion.ul variants={item} className={`grid gap-2.5 ${c.services.length > 4 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2'}`} aria-label={t('companies.services')}>
          {c.services.map((s) => (
            <li key={s.label.en} className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm font-medium ${chip}`}>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ background: `${c.color}1f`, color: c.color }}>
                <Icon name={s.icon} size={17} />
              </span>
              <span className="leading-tight">{l(s.label)}</span>
            </li>
          ))}
        </motion.ul>
      )}

      {c.govServices && (
        <motion.div variants={item}>
          <p className={`text-xs font-semibold uppercase tracking-[0.16em] [:root[lang=ar]_&]:tracking-normal ${muted}`}>{t('companies.govServices')}</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {c.govServices.map((id) => {
              const p = partnerById(id);
              return p ? (
                <li key={id} className={`rounded-full border px-2.5 py-1 text-xs font-medium ${chip}`}>
                  {l(p.name).replace(/\s*[—(].*$/, '')}
                </li>
              ) : null;
            })}
          </ul>
        </motion.div>
      )}

      {c.bankServices && (
        <motion.div variants={item}>
          <p className={`text-xs font-semibold uppercase tracking-[0.16em] [:root[lang=ar]_&]:tracking-normal ${muted}`}>{t('companies.bankServices')}</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {c.bankServices.map((id) => {
              const p = partnerById(id);
              return p ? (
                <li key={id} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${chip}`}>
                  <Icon name="bank" size={13} /> {l(p.name)}
                </li>
              ) : null;
            })}
          </ul>
        </motion.div>
      )}

      {c.badge && (
        <motion.div variants={item} className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#3BFFC1] to-[#FFC9A3] px-3.5 py-1.5 text-sm font-bold text-brand-space shadow-[0_8px_24px_-10px_rgba(59,255,193,.8)]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-space/60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-space" />
            </span>
            {l(c.badge.label)}
          </span>
          {c.badge.partners.map((id) => {
            const p = partnerById(id);
            return p ? <Logo key={id} src={p.logo} name={l(p.name)} height={26} tone={onDark ? 'light' : 'auto'} imgClassName={onDark ? 'invert' : 'dark:invert'} /> : null;
          })}
        </motion.div>
      )}

      <motion.div variants={item} className="mt-1 flex flex-wrap gap-3">
        <Magnetic>
          <a
            href={waLink(c.whatsapp, l(c.whatsappMessage))}
            target="_blank"
            rel="noopener noreferrer"
            className="btn text-white shadow-lg"
            style={{ background: c.id === 'labayak' ? '#1B2A6B' : c.color }}
            aria-label={`${t('companies.contactCompany')} — ${l(c.name)} ${t('common.opensNewTab')}`}
          >
            <Icon name="whatsapp" size={18} /> {t('companies.contactCompany')}
          </a>
        </Magnetic>
        {!isPlaceholder(c.url) && (
          <Magnetic>
            <a
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              className={onDark ? 'btn-ghost' : 'btn-outline'}
              aria-label={`${c.urlLabel ? l(c.urlLabel) : t('companies.visitWebsite')} ${t('common.opensNewTab')}`}
            >
              {c.urlLabel ? l(c.urlLabel) : t('companies.visitWebsite')} <Icon name="external" size={16} />
            </a>
          </Magnetic>
        )}
      </motion.div>
    </motion.div>
  );
}
