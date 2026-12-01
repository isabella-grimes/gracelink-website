import { CertificateFrame, VerifiedSeal } from '../components/CertificateFrame';
import { Icon } from '../components/Icon';
import { Logo } from '../components/Logo';
import { Ph } from '../components/Placeholder';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SplitText';
import { site } from '../data/site';
import { useLang } from '../i18n';

export function IATA() {
  const { t } = useLang();
  const points = t('iata.points', { returnObjects: true }) as unknown as string[];
  return (
    <section id="iata" aria-labelledby="iata-title" className="section overflow-hidden bg-bg">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-line to-transparent" />
      <div className="container grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <div className="mb-8 flex items-center gap-5">
            <Logo src="certificates/iata-logo.svg" name="IATA" height={56} color="#1B2A6B" />
            <VerifiedSeal label={t('iata.verified')} />
          </div>
          <SectionHeading id="iata-title" eyebrow={t('iata.eyebrow')} title={t('iata.title')} />
          <Reveal>
            <p className="mt-6 text-lg leading-relaxed text-muted">
              {t('iata.text')}{' '}
              <span className="font-semibold text-ink">
                {t('iata.codeLabel')}: <Ph value={site.iataNumber} />.
              </span>
            </p>
            <ul className="mt-8 space-y-3">
              {Array.isArray(points) &&
                points.map((p) => (
                  <li key={p} className="flex items-start gap-3 text-ink">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-gold/20 text-accent-ink">
                      <Icon name="check" size={14} strokeWidth={2.4} />
                    </span>
                    {p}
                  </li>
                ))}
            </ul>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <CertificateFrame />
        </Reveal>
      </div>
    </section>
  );
}
