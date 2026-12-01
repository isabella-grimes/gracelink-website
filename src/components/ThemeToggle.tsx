import { AnimatePresence, motion } from 'framer-motion';
import { useLang } from '../i18n';
import { useTheme } from '../lib/theme';
import { Icon } from './Icon';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const { t } = useLang();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? t('nav.themeLight') : t('nav.themeDark')}
      aria-pressed={dark}
      className={`relative grid h-10 w-10 place-items-center overflow-hidden rounded-full border border-white/20 text-white transition-colors hover:border-brand-gold hover:text-brand-gold ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ y: 18, opacity: 0, rotate: -40 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: -18, opacity: 0, rotate: 40 }}
          transition={{ duration: 0.25 }}
        >
          <Icon name={dark ? 'sun' : 'moon'} size={18} />
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
