import { useRef, type ElementType } from 'react';
import { useLang } from '../i18n';
import { gsap, useGSAP } from '../lib/gsap';
import { prefersReducedMotion } from '../lib/media';

interface SplitTextProps {
  text: string;
  as?: ElementType;
  className?: string;
  /** Animate immediately instead of on scroll */
  immediate?: boolean;
  delay?: number;
  id?: string;
}

/**
 * Split-text reveal. English animates letter by letter; Arabic animates word
 * by word (splitting Arabic letters would break their joined shapes).
 * Screen readers get the plain sentence.
 */
export function SplitText({ text, as: Tag = 'h2', className = '', immediate, delay = 0, id }: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);
  const { lang } = useLang();
  const byLetter = lang === 'en';
  const words = text.split(/\s+/).filter(Boolean);

  useGSAP(
    () => {
      if (!ref.current || prefersReducedMotion()) return;
      const units = ref.current.querySelectorAll('[data-split-unit]');
      gsap.from(units, {
        yPercent: 115,
        rotate: byLetter ? 6 : 0,
        duration: 1,
        delay,
        ease: 'expo.out',
        stagger: byLetter ? 0.016 : 0.07,
        scrollTrigger: immediate ? undefined : { trigger: ref.current, start: 'top 88%', once: true },
      });
    },
    { scope: ref, dependencies: [text, byLetter], revertOnUpdate: true },
  );

  return (
    <Tag ref={ref} id={id} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wi) => (
          <span key={`${word}-${wi}`}>
            <span className="inline-block overflow-hidden pb-[0.12em] align-bottom [margin-bottom:-0.12em]">
              {byLetter ? (
                <span className="inline-block whitespace-nowrap">
                  {[...word].map((ch, ci) => (
                    <span key={ci} data-split-unit className="inline-block will-change-transform">
                      {ch}
                    </span>
                  ))}
                </span>
              ) : (
                <span data-split-unit className="inline-block will-change-transform">
                  {word}
                </span>
              )}
            </span>
            {wi < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </Tag>
  );
}

/** Eyebrow + split heading + optional intro paragraph. */
export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = 'start',
  tone = 'auto',
  id,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  align?: 'start' | 'center';
  tone?: 'auto' | 'light';
  id?: string;
}) {
  const center = align === 'center';
  return (
    <div className={`max-w-3xl ${center ? 'mx-auto text-center' : ''}`}>
      <p className={`eyebrow ${tone === 'light' ? '!text-brand-gold' : ''}`}>{eyebrow}</p>
      <SplitText id={id} text={title} className={`section-title mt-4 text-balance ${tone === 'light' ? '!text-white' : ''}`} />
      {intro && <p className={`mt-5 text-lg leading-relaxed ${tone === 'light' ? 'text-white/75' : 'text-muted'} text-pretty`}>{intro}</p>}
    </div>
  );
}
