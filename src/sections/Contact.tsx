import { useEffect, useRef, useState } from 'react';
import { ContactForm } from '../components/ContactForm';
import { Icon } from '../components/Icon';
import { Ph } from '../components/Placeholder';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SplitText';
import { isPlaceholder, site } from '../data/site';
import { useLang } from '../i18n';
import { waLink } from '../lib/whatsapp';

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
            {site.phones.map((p, i) => (
              <Reveal key={p.tel} delay={i * 0.08} className="rounded-[28px] border border-line bg-bg p-6">
                <p className="text-sm font-medium text-muted">{i === 0 ? 'GraceLink Group' : l({ en: 'Second line', ar: 'الخط الثاني' })}</p>
                <p className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl" dir="ltr" style={{ textAlign: 'start' }}>
                  <bdi>{p.display}</bdi>
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a href={`tel:${p.tel}`} className="btn-primary !min-h-[44px] !px-5 !py-2 text-sm">
                    <Icon name="phone" size={16} /> {t('contact.call')}
                  </a>
                  <a href={waLink(p.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn !min-h-[44px] bg-[#25D366] !px-5 !py-2 text-sm text-[#05301a] hover:bg-[#2fe072]" aria-label={`${t('contact.whatsapp')} ${p.display} ${t('common.opensNewTab')}`}>
                    <Icon name="whatsapp" size={16} /> {t('contact.whatsapp')}
                  </a>
                </div>
              </Reveal>
            ))}
            <Reveal delay={0.16} className="grid gap-4 rounded-[28px] border border-line bg-bg p-6 sm:grid-cols-2">
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Icon name="pin" size={16} className="text-accent" /> {t('contact.address')}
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
