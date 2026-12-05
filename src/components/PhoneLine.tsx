import type { Phone } from '../data/site';
import { useLang } from '../i18n';
import { waLink } from '../lib/whatsapp';
import { Icon } from './Icon';

/** One phone line: what it's for, the number, and Call / WhatsApp buttons. */
export function PhoneLine({ line, onDark = false, compact = false }: { line: Phone; onDark?: boolean; compact?: boolean }) {
  const { t, l } = useLang();
  const btn = `grid ${compact ? 'h-9 w-9' : 'h-11 w-11'} shrink-0 place-items-center rounded-full transition-transform hover:scale-105`;
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className={`text-xs font-medium leading-snug ${onDark ? 'text-white/70' : 'text-muted'}`}>{l(line.label)}</p>
        <a
          href={`tel:${line.tel}`}
          className={`mt-0.5 block whitespace-nowrap font-display font-bold hover:underline ${compact ? 'text-base' : 'text-xl sm:text-2xl'} ${onDark ? 'text-white' : 'text-ink'}`}
          dir="ltr"
          style={{ textAlign: 'start' }}
        >
          <bdi>{line.display}</bdi>
        </a>
      </div>
      <div className={`flex shrink-0 ${compact ? 'gap-1.5' : 'gap-2'}`}>
        <a href={`tel:${line.tel}`} className={`${btn} ${onDark ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-brand-navy text-white dark:bg-brand-royal'}`} aria-label={`${t('contact.call')} ${line.display}`}>
          <Icon name="phone" size={compact ? 15 : 18} />
        </a>
        <a
          href={waLink(line.whatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btn} bg-[#25D366] text-[#05301a]`}
          aria-label={`${t('contact.whatsapp')} ${line.display} ${t('common.opensNewTab')}`}
        >
          <Icon name="whatsapp" size={compact ? 16 : 19} />
        </a>
      </div>
    </div>
  );
}
