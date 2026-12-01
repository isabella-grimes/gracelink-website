import { useState } from 'react';
import { asset } from '../lib/assets';
import { useIsDark } from '../lib/theme';

interface LogoProps {
  /** Path relative to /public/assets/ */
  src: string;
  /** Company / organisation name — used for alt text and the placeholder */
  name: string;
  /** Rendered height in px (width follows the logo's aspect ratio) */
  height: number;
  className?: string;
  /** Colour of the placeholder text */
  tone?: 'auto' | 'light' | 'dark';
  /** Decorative duplicates (e.g. second marquee copy) are hidden from AT */
  decorative?: boolean;
  priority?: boolean;
  /** Accent colour for the placeholder monogram */
  color?: string;
  /** Extra classes for the <img> only (e.g. dark-mode inversion of black logos) */
  imgClassName?: string;
}

/**
 * Transparent logo placed directly on the background — no box behind it.
 * If the file is missing (per the build-time manifest) or fails to load,
 * a clean typographic placeholder with the name is shown instead.
 */
export function Logo({ src, name, height, className = '', tone = 'auto', decorative, priority, color, imgClassName = '' }: LogoProps) {
  const isDark = useIsDark();
  // 'auto' sits on a theme-following background → white (-light) logo in dark mode
  const meta = asset(src, { light: tone === 'light' || (tone === 'auto' && isDark) });
  const [failed, setFailed] = useState(false);

  if (!meta || failed) {
    const toneClass = tone === 'light' ? 'text-white' : tone === 'dark' ? 'text-brand-navy' : 'text-ink';
    const initials = name
      .replace(/[—–-].*$/, '')
      .split(/\s+/)
      .filter((w) => /^[A-Z0-9\u0600-\u06FF]/.test(w))
      .slice(0, 2)
      .map((w) => w[0])
      .join('');
    return (
      <span
        className={`inline-flex items-center gap-2 font-display font-bold leading-tight ${toneClass} ${className}`}
        style={{ minHeight: height }}
        role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : name}
        aria-hidden={decorative || undefined}
      >
        <span
          aria-hidden="true"
          className="grid shrink-0 place-items-center rounded-full border-2 font-display font-extrabold"
          style={{ width: height * 0.8, height: height * 0.8, fontSize: Math.max(10, height * 0.3), borderColor: color ?? 'currentColor', color: color ?? 'currentColor' }}
        >
          {initials}
        </span>
        <span aria-hidden="true" style={{ fontSize: Math.max(11, Math.min(20, height * 0.32)) }} className="max-w-[14ch] text-balance">
          {name}
        </span>
      </span>
    );
  }

  const ratio = meta.width && meta.height ? meta.width / meta.height : undefined;
  const width = ratio ? Math.round(height * ratio) : undefined;

  return (
    <img
      src={meta.url}
      alt={decorative ? '' : name}
      aria-hidden={decorative || undefined}
      height={height}
      width={width}
      style={{ height, width: width ?? 'auto' }}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      className={`logo-glow select-none object-contain ${className} ${imgClassName}`}
    />
  );
}
