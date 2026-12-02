import { motion } from 'framer-motion';
import { Icon } from '../components/Icon';
import { SectionHeading } from '../components/SplitText';
import { TiltCard } from '../components/TiltCard';
import type { IconName } from '../data/icons';
import { site } from '../data/site';
import { useLang } from '../i18n';
import { useReducedMotion } from '../lib/media';

const TILES: { key: string; icon: IconName; color: string }[] = [
  { key: 'experience', icon: 'award', color: '#D4A017' },
  { key: 'iata', icon: 'shield', color: '#1E5BD8' },
  { key: 'oneGroup', icon: 'layers', color: '#1FA33A' },
  { key: 'languages', icon: 'languages', color: '#C9A24B' },
];

export function WhyUs() {
  const { t, l } = useLang();
  const reduced = useReducedMotion();
  return (
    <section id="why" aria-labelledby="why-title" className="section bg-bg">
      <div className="container">
        <SectionHeading id="why-title" eyebrow={t('why.eyebrow')} title={t('why.title')} />
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TILES.map((tile, i) => (
            <motion.li
              key={tile.key}
              className="h-full"
              initial={reduced ? false : { opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 0.7, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <TiltCard className="group flex h-full flex-col rounded-[28px] border border-line bg-surface p-7 shadow-card">
                <motion.span
                  className="grid h-14 w-14 place-items-center rounded-2xl"
                  style={{ background: `${tile.color}1f`, color: tile.color }}
                  initial={reduced ? false : { scale: 0.4, rotate: -25 }}
                  whileInView={{ scale: 1, rotate: 0 }}
                  viewport={{ once: true }}
                  transition={{ type: 'spring', stiffness: 220, damping: 12, delay: 0.2 + i * 0.1 }}
                >
                  <Icon name={tile.icon} size={28} className="transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6" />
                </motion.span>
                <h3 className="mt-6 font-display text-xl font-bold text-ink">{t(`why.items.${tile.key}.title`)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {t(`why.items.${tile.key}.text`)}
                  {tile.key === 'languages' && <span className="mt-2 block font-semibold text-ink">{l(site.languages)}</span>}
                </p>
                <span aria-hidden="true" className="absolute inset-x-7 bottom-0 h-1 origin-left scale-x-0 rounded-full transition-transform duration-500 group-hover:scale-x-100 rtl:origin-right" style={{ background: tile.color }} />
              </TiltCard>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
