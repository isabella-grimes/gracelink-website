import { motion } from 'framer-motion';
import { site } from '../data/site';
import { useLang } from '../i18n';
import { waLink } from '../lib/whatsapp';
import { Icon } from './Icon';

/** Floating WhatsApp button — bottom-right in LTR, bottom-left in RTL (logical `end`). */
export function WhatsAppFab({ show }: { show: boolean }) {
  const { t, lang } = useLang();
  const message = lang === 'ar' ? 'السلام عليكم، أرغب في الاستفسار عن خدمات غريس لينك.' : 'Hello GraceLink, I have an enquiry.';
  return (
    <motion.a
      href={waLink(site.primaryWhatsapp, message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${t('common.whatsappFab')} ${t('common.opensNewTab')}`}
      initial={false}
      animate={show ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      className="fixed bottom-5 end-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-6px_rgba(37,211,102,.6)] transition-transform hover:scale-105 sm:bottom-7 sm:end-7"
      style={{ pointerEvents: show ? 'auto' : 'none' }}
    >
      <span aria-hidden="true" className="absolute inset-0 animate-pulse-ring rounded-full bg-[#25D366]/50" />
      <Icon name="whatsapp" size={28} className="relative" />
    </motion.a>
  );
}
