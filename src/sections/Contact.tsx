import { useEffect, useRef, useState } from 'react';
import { ContactForm } from '../components/ContactForm';
import { Icon } from '../components/Icon';
import { PhoneLine } from '../components/PhoneLine';
import { Ph } from '../components/Placeholder';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SplitText';
import { isPlaceholder, site } from '../data/site';
import { useLang } from '../i18n';

/** Google Maps embed, mounted only when scrolled near (keeps third-party JS off the critical path). */
function LazyMap() {
  const { t, lang } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setShow(true);
        io.disconnect();
      }
    }, { rootMargin: '200px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const query = isPlaceholder(site.address.mapQuery) ? 'Jeddah, Saudi Arabia' : site.address.mapQuery;
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&hl=${lang}&z=13&output=embed`;
  return (
    <div ref={ref} className="relative aspect-[16/10] overflow-hidden rounded-[28px] border border-line bg-surface">
      {show ? (
        <iframe title={t('contact.mapTitle')} src={src} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 h-full w-full border-0 grayscale-[0.2] dark:invert-[0.9] dark:hue-rotate-180" allowFullScreen />
      ) : (
        <div className="absolute inset-0 grid place-items-center text-muted">
          <Icon name="pin" size={28} />
        </div>
      )}
    </div>
  );
}

export function Contact() {
  const { t, l } = useLang();
  return (
    <section id="contact" aria-labelledby="contact-title" className="section bg-surface">
      <div className="container">
        <SectionHeading id="contact-title" eyebrow={t('contact.eyebrow')} title={t('contact.title')} intro={t('contact.subtitle')} />
        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            {site.offices.map((office, i) => (
              <Reveal key={office.id} delay={i * 0.08} className="rounded-[28px] border border-line bg-bg p-6">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-brand-gold font-display text-xs font-extrabold text-accent-ink" aria-hidden="true">
                    {office.country}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold leading-tight text-ink">{l(office.name)}</h3>
                    <p className="text-sm text-muted">{l(office.company)}</p>
                  </div>
                </div>
                <div className="mt-5 space-y-4 divide-y divide-line [&>*:not(:first-child)]:pt-4">
                  {office.lines.map((line) => (
                    <PhoneLine key={line.tel} line={line} />
                  ))}
                </div>
                {office.services && (
                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {office.services.map((sv) => (
                      <li key={sv.en} className="chip">
                        <Icon name="check" size={13} className="text-brand-green" /> {l(sv)}
                      </li>
                    ))}
                  </ul>
                )}
              </Reveal>
            ))}
            <Reveal delay={0.16} className="grid gap-4 rounded-[28px] border border-line bg-bg p-6 sm:grid-cols-2">
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Icon name="pin" size={16} className="text-accent" /> {l(site.offices[0].name)}
                </p>
                <p className="mt-1.5 text-muted">
                  <Ph value={l(site.address.street)} />
                  <br />
                  {l(site.address.city)}
                </p>
                {!isPlaceholder(site.address.mapLink) && (
                  <a
                    href={site.address.mapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-accent underline-offset-4 hover:underline"
                    aria-label={`${t('contact.directions')} — Google Maps ${t('common.opensNewTab')}`}
                  >
                    <Icon name="external" size={15} /> {t('contact.directions')}
                  </a>
                )}
              </div>
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Icon name="clock" size={16} className="text-accent" /> {t('contact.hours')}
                </p>
                <p className="mt-1.5 text-muted">
                  <Ph value={l(site.hours)} />
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.2}>
              <LazyMap />
            </Reveal>
          </div>
          <Reveal delay={0.1} className="lg:col-span-7">
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
