import { useCallback, useEffect, useRef } from 'react';
import { Icon } from '../components/Icon';
import { Reveal } from '../components/Reveal';
import type { Department, Member, Stat } from '../data/team';
import { useLang } from '../i18n';
import { assetUrl } from '../lib/assets';
import { gsap, useGSAP } from '../lib/gsap';
import { pagePath } from '../lib/page';
import { waLink } from '../lib/whatsapp';

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 0 });
const formatStat = (s: Stat, v: number) => `${s.compact ? compact.format(v) : Math.round(v).toLocaleString('en-US')}${v >= s.value ? (s.suffix ?? '') : ''}`;

const frameUrl = (m: Member, i: number) => assetUrl(`${m.photoDir}/f${String(i).padStart(2, '0')}.webp`);

/**
 * A team member's portfolio as a scroll story.
 * Desktop: the section pins while the portrait (real video frames) turns to face
 * you, the name rises, the numbers count up with your scroll, the story and the
 * contact buttons arrive — then he blinks now and then while you decide.
 * Phones: the same beats play as you scroll past, without pinning.
 * Reduced motion: everything is shown at once, portrait looking at the camera.
 */
export function Portfolio({ member: m, department, intro = false }: { member: Member; department: Department; /** First thing on its own page: name & photo play in on load */ intro?: boolean }) {
  const { t, l, lang } = useLang();
  const root = useRef<HTMLDivElement>(null);
  const frames = useRef<(HTMLImageElement | null)[]>([]);
  const current = useRef(0);
  const statEls = useRef<(HTMLSpanElement | null)[]>([]);
  const idle = useRef(false);
  const hovering = useRef(false);
  const zTop = useRef(1);
  const fadeTimer = useRef(0);
  const shuffleTimer = useRef(0);

  /**
   * Show one portrait frame. Instant for scroll scrubbing and blinks; `smooth`
   * cross-fades the new frame in on top of the old one (no dip to the background).
   */
  const showFrame = useCallback((i: number, smooth = false) => {
    const next = Math.max(0, Math.min(m.frames - 1, Math.round(i)));
    if (next === current.current) return;
    const el = frames.current[next];
    if (!el) return;
    window.clearTimeout(fadeTimer.current);
    const hideOthers = () =>
      frames.current.forEach((f, k) => {
        if (f && k !== next) {
          f.style.transition = 'none';
          f.style.opacity = '0';
        }
      });
    el.style.zIndex = String(++zTop.current);
    if (smooth) {
      el.style.transition = 'opacity 0.5s cubic-bezier(.4,0,.2,1)';
      el.style.opacity = '1';
      fadeTimer.current = window.setTimeout(hideOthers, 520);
    } else {
      el.style.transition = 'none';
      el.style.opacity = '1';
      hideOthers();
    }
    current.current = next;
  }, [m.frames]);

  /** Scroll-driven frames pause while the mouse is shuffling the portrait. */
  const setFrame = useCallback((i: number) => {
    if (!hovering.current) showFrame(i);
  }, [showFrame]);

  // Hover (mouse) or tap (touch): shuffle through his expressions at random, smoothly.
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shuffleStep = () => {
    let n = current.current;
    while (n === current.current) n = Math.floor(Math.random() * m.frames);
    showFrame(n, true);
  };
  const startShuffle = (burst?: number) => {
    if (reduced()) return;
    window.clearInterval(shuffleTimer.current);
    hovering.current = true;
    let left = burst ?? Infinity;
    shuffleStep();
    shuffleTimer.current = window.setInterval(() => {
      if (--left <= 0) return stopShuffle();
      shuffleStep();
    }, 620);
  };
  const stopShuffle = () => {
    window.clearInterval(shuffleTimer.current);
    if (!hovering.current) return;
    hovering.current = false;
    showFrame(m.restFrame, true);
  };
  useEffect(() => () => {
    window.clearInterval(shuffleTimer.current);
    window.clearTimeout(fadeTimer.current);
  }, []);

  const setStats = (p: number) =>
    m.stats.forEach((s, i) => {
      const el = statEls.current[i];
      if (el) el.textContent = formatStat(s, s.value * p);
    });

  // Now and then, while he is looking at you, he blinks.
  useEffect(() => {
    let timer = 0;
    let playing = 0;
    const blink = () => {
      if (idle.current && !hovering.current && current.current === m.restFrame && !document.hidden) {
        let k = 0;
        playing = window.setInterval(() => {
          if (hovering.current) return window.clearInterval(playing);
          setFrame(m.blink[k++]);
          if (k >= m.blink.length) window.clearInterval(playing);
        }, 55);
      }
      timer = window.setTimeout(blink, 3800 + Math.random() * 3200);
    };
    timer = window.setTimeout(blink, 2500);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(playing);
    };
  }, [m, setFrame]);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      // Everything visible, portrait looking at the camera
      const rest = () => {
        setFrame(m.restFrame);
        setStats(1);
        idle.current = true;
      };

      mm.add('(prefers-reduced-motion: reduce)', rest);

      // Desktop: pinned, scrubbed story
      mm.add('(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)', () => {
        idle.current = false;
        setFrame(0);
        setStats(0);
        const ring = el.querySelector<SVGCircleElement>('[data-p="ring"]') ?? undefined;
        const len = ring ? ring.getTotalLength() : 0;
        const proxy = { f: 0, n: 0 };
        const tl = gsap.timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: '+=230%',
            pin: q('[data-p="stage"]')[0],
            scrub: 0.6,
            anticipatePin: 1,
            onUpdate: (self) => {
              idle.current = self.progress > 0.97;
            },
          },
        });
        if (intro) {
          // Opening screen of the expert's page: photo, name and tagline play in on load
          gsap
            .timeline({ delay: 0.1, defaults: { ease: 'expo.out' } })
            .from(q('[data-p="card"]'), { scale: 0.9, opacity: 0, duration: 1.2 }, 0)
            .from(q('[data-p="crumb"]'), { opacity: 0, y: 12, duration: 0.8 }, 0.1)
            .from(q('[data-p="role"]'), { opacity: 0, y: 20, duration: 0.8 }, 0.2)
            .from(q('[data-p="word"]'), { yPercent: 115, duration: 1.1, stagger: 0.1 }, 0.3)
            .from(q('[data-p="tagline"]'), { opacity: 0, y: 16, duration: 0.9 }, 0.6)
            .from(q('[data-p="hint"]'), { opacity: 0, duration: 0.8 }, 1);
        } else {
          tl.fromTo(q('[data-p="card"]'), { scale: 0.86, yPercent: 6, opacity: 0.35 }, { scale: 1, yPercent: 0, opacity: 1, duration: 0.16 }, 0)
            .from(q('[data-p="role"]'), { opacity: 0, y: 24, duration: 0.08 }, 0.05)
            .from(q('[data-p="word"]'), { yPercent: 115, duration: 0.12, stagger: 0.03 }, 0.07)
            .from(q('[data-p="tagline"]'), { opacity: 0, y: 20, duration: 0.08 }, 0.2);
        }
        tl.fromTo(q('[data-p="glow"]'), { scale: 0.5, opacity: intro ? 0.4 : 0 }, { scale: 1, opacity: 1, duration: 0.3 }, 0)
          .to(q('[data-p="hint"]'), { opacity: 0, y: -10, duration: 0.06 }, 0.02)
          .to(proxy, { f: m.restFrame, duration: 0.55, ease: 'none', onUpdate: () => setFrame(proxy.f) }, 0)
          .from(q('[data-p="stat"]'), { opacity: 0, y: 30, duration: 0.08, stagger: 0.04 }, 0.27)
          .to(proxy, { n: 1, duration: 0.24, ease: 'power1.out', onUpdate: () => setStats(proxy.n) }, 0.29)
          .from(q('[data-p="bio"]'), { opacity: 0, y: 24, duration: 0.1, stagger: 0.06 }, 0.52)
          .from(q('[data-p="cta"]'), { opacity: 0, y: 18, scale: 0.92, duration: 0.07, stagger: 0.035 }, 0.72)
          .to({}, { duration: 0.08 }, 0.92);
        if (ring) tl.fromTo(ring, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.6, ease: 'none' }, 0);
      });

      // Phones & tablets: beats play as you scroll by, no pinning
      mm.add('(max-width: 1023px), (max-height: 599px)', () => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduce) return;
        idle.current = false;
        setFrame(0);
        setStats(0);
        const card = q('[data-p="card"]')[0];
        gsap.to({}, {
          scrollTrigger: {
            trigger: card,
            start: 'top 85%',
            end: 'bottom 55%',
            scrub: 0.4,
            onUpdate: (self) => {
              setFrame(self.progress * m.restFrame);
              idle.current = self.progress > 0.97;
            },
          },
        });
        const ring = el.querySelector<SVGCircleElement>('[data-p="ring"]') ?? undefined;
        if (ring) {
          const len = ring.getTotalLength();
          gsap.fromTo(ring, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: card, start: 'top 85%', end: 'bottom 55%', scrub: 0.4 } });
        }
        gsap.set(q('[data-p="hint"]'), { display: 'none' });
        gsap.from(q('[data-p="word"]'), { yPercent: 115, duration: 0.9, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: q('[data-p="name"]')[0], start: 'top 90%', once: true } });
        const proxy = { n: 0 };
        gsap.to(proxy, {
          n: 1,
          duration: 1.8,
          ease: 'expo.out',
          onUpdate: () => setStats(proxy.n),
          scrollTrigger: { trigger: q('[data-p="stats"]')[0], start: 'top 85%', once: true },
        });
        ['role', 'tagline', 'stat', 'bio', 'cta'].forEach((key) =>
          q(`[data-p="${key}"]`).forEach((node) =>
            gsap.from(node, { opacity: 0, y: 24, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: node, start: 'top 92%', once: true } }),
          ),
        );
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [lang], revertOnUpdate: true },
  );

  const name = l(m.name);
  const role = l(m.role);
  const NameTag = intro ? 'h1' : 'h2';
  const mail = `mailto:${m.email}?subject=${encodeURIComponent(lang === 'ar' ? 'استفسار سفر — غريس لينك' : 'Travel enquiry — GraceLink')}`;
  const buttons = [
    { key: 'whatsapp', icon: 'whatsapp' as const, label: t('team.whatsapp'), value: m.phoneDisplay, href: waLink(m.whatsapp, l(m.whatsappMessage)), ext: true, cls: 'bg-[#25D366] text-white hover:bg-[#1ebe5b] shadow-[0_10px_30px_-10px_rgba(37,211,102,.7)]' },
    { key: 'call', icon: 'phone' as const, label: t('team.call'), value: m.phoneDisplay, href: `tel:${m.tel}`, cls: 'bg-brand-gold text-brand-space hover:bg-[#e6b42a] shadow-glow' },
    { key: 'email', icon: 'mail' as const, label: t('team.email'), value: m.email, href: mail, cls: 'border border-white/25 bg-white/5 text-white hover:border-white/60 hover:bg-white/10' },
  ];

  return (
    <div ref={root} id={m.id} className="relative bg-brand-space text-white">
      <div data-p="stage" className="pf-stage relative flex min-h-[100svh] items-center overflow-hidden py-20 lg:h-[100svh] lg:pb-0 lg:pt-[72px]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#060B22,#0B1438_55%,#060B22)]" />
        <div className="container relative grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Portrait */}
          <div className="pf-portrait relative mx-auto w-full max-w-[340px] sm:max-w-[400px] lg:col-span-5 lg:max-w-[440px]">
            <div data-p="glow" aria-hidden="true" className="absolute -inset-[18%] rounded-full bg-[radial-gradient(circle,rgba(30,91,216,.55),rgba(30,91,216,.12)_45%,transparent_70%)]" />
            <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute -inset-[9%] h-[118%] w-[118%] -rotate-90 overflow-visible">
              <circle cx="50" cy="50" r="49" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth=".35" />
              <circle data-p="ring" cx="50" cy="50" r="49" fill="none" stroke="#D4A017" strokeWidth=".6" strokeLinecap="round" />
            </svg>
            <figure
              data-p="card"
              onPointerEnter={(e) => e.pointerType !== 'touch' && startShuffle()}
              onPointerLeave={(e) => e.pointerType !== 'touch' && stopShuffle()}
              onPointerDown={(e) => e.pointerType === 'touch' && startShuffle(5)}
              className="group relative aspect-[420/478] overflow-hidden rounded-[32px] bg-[#0d2c8f] shadow-[0_40px_80px_-30px_rgba(0,0,0,.8)] ring-1 ring-white/15 transition-shadow duration-500 hover:shadow-[0_40px_90px_-25px_rgba(212,160,23,.45)]"
            >
              <div className="absolute inset-0 transition-transform duration-[1.2s] ease-out group-hover:scale-[1.045]">
              {Array.from({ length: m.frames }, (_, i) => (
                <img
                  key={i}
                  ref={(node) => {
                    frames.current[i] = node;
                  }}
                  src={frameUrl(m, i)}
                  alt={i === 0 ? t('team.photoAlt', { name, role }) : ''}
                  aria-hidden={i === 0 ? undefined : true}
                  width={420}
                  height={478}
                  decoding="async"
                  loading={intro && i === 0 ? 'eager' : 'lazy'}
                  fetchPriority={intro && i === 0 ? 'high' : 'auto'}
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{ opacity: i === current.current ? 1 : 0 }}
                />
              ))}
              </div>
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#060B22]/85 to-transparent" />
              <figcaption className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 text-sm">
                <span className="inline-flex items-center gap-2 rounded-full bg-black/35 px-3 py-1.5 font-semibold backdrop-blur">
                  <span className="h-2 w-2 rounded-full bg-brand-green shadow-[0_0_10px_#1FA33A]" />
                  {l(department.name)}
                </span>
                <span className="rounded-full bg-brand-gold px-3 py-1.5 font-display text-xs font-extrabold text-brand-space">IATA</span>
              </figcaption>
            </figure>
            <p data-p="hint" aria-hidden="true" className="absolute -bottom-14 inset-x-0 hidden items-center justify-center gap-2 text-sm text-white/55 lg:flex">
              <span className="relative block h-8 w-5 rounded-full border border-white/40">
                <span className="absolute start-1/2 top-1.5 h-1.5 w-1 -translate-x-1/2 rounded-full bg-brand-gold motion-safe:animate-bounce" />
              </span>
              {t('team.scroll')}
            </p>
          </div>

          {/* Story */}
          <div className="lg:col-span-7">
            {intro && (
              <nav data-p="crumb" aria-label={t('team.breadcrumb')} className="mb-3 text-sm text-white/55">
                <ol className="flex flex-wrap items-center gap-1.5">
                  <li>
                    <a href={pagePath('team', lang)} className="inline-flex items-center gap-1.5 font-semibold text-white/80 hover:text-brand-gold">
                      <Icon name="arrow" size={15} flipRtl className="rotate-180" />
                      {t('team.backTo')}
                    </a>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li>{l(department.name)}</li>
                </ol>
              </nav>
            )}
            <p data-p="role" className="inline-flex items-center gap-2 font-display text-sm font-bold uppercase tracking-[0.2em] text-brand-gold [:root[lang=ar]_&]:tracking-normal">
              <Icon name="plane" size={16} />
              {role}
            </p>
            <NameTag data-p="name" className="pf-name mt-3 font-display text-5xl font-extrabold leading-[1.02] sm:text-6xl xl:text-7xl">
              <span className="sr-only">{name}</span>
              <span aria-hidden="true">
                {name.split(' ').map((w, i) => (
                  <span key={i} className="me-[0.25em] inline-block overflow-hidden pb-[0.1em] align-bottom">
                    <span data-p="word" className={`inline-block ${i === 1 ? 'bg-gradient-to-r from-brand-gold to-[#f3d27a] bg-clip-text text-transparent' : ''}`}>
                      {w}
                    </span>
                  </span>
                ))}
              </span>
            </NameTag>
            <p data-p="tagline" className="pf-tagline mt-4 max-w-xl text-lg text-white/75 md:text-xl">{l(m.tagline)}</p>

            <dl data-p="stats" className="pf-stats mt-8 grid max-w-2xl grid-cols-3 gap-3 sm:gap-4">
              {m.stats.map((s, i) => (
                <div key={i} data-p="stat" className="relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] p-3 sm:p-5">
                  <dt className="order-2 mt-1 text-xs leading-snug text-white/65 sm:text-sm">{l(s.label)}</dt>
                  <dd className="order-1 whitespace-nowrap font-display text-[clamp(1.35rem,6.4vw,1.9rem)] font-extrabold tabular-nums text-white sm:text-4xl xl:text-5xl">
                    <span className="sr-only">{formatStat(s, s.value)}</span>
                    <span
                      aria-hidden="true"
                      dir="ltr"
                      ref={(node) => {
                        statEls.current[i] = node;
                      }}
                    >
                      {formatStat(s, s.value)}
                    </span>
                  </dd>
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-brand-gold/0 via-brand-gold/70 to-brand-gold/0" />
                </div>
              ))}
            </dl>

            <div className="pf-bio mt-7 max-w-2xl space-y-3 text-base leading-relaxed text-white/75">
              {m.bio.map((p, i) => (
                <p key={i} data-p="bio">
                  {l(p)}
                </p>
              ))}
            </div>

            <ul className="pf-cta mt-8 flex flex-wrap gap-3" aria-label={t('team.contactTitle', { name })}>
              {buttons.map((b) => (
                <li key={b.key} data-p="cta">
                  <a
                    href={b.href}
                    {...(b.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    aria-label={`${b.label} ${name} — ${b.value}${b.ext ? ` ${t('common.opensNewTab')}` : ''}`}
                    className={`btn ${b.cls}`}
                  >
                    <Icon name={b.icon} size={19} />
                    {b.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <ContactCard member={m} buttons={buttons} />
    </div>
  );
}

type Button = { key: string; icon: 'whatsapp' | 'phone' | 'mail'; label: string; value: string; href: string; ext?: boolean };

/** Expertise + a direct-contact card with the actual numbers and address visible. */
function ContactCard({ member: m, buttons }: { member: Member; buttons: Button[] }) {
  const { t, l } = useLang();
  const name = l(m.name);
  return (
    <div className="relative bg-bg py-20 text-ink md:py-28">
      <div className="container grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <Reveal>
            <h2 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-accent [:root[lang=ar]_&]:tracking-normal">{t('team.expertise')}</h2>
          </Reveal>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {m.expertise.map((e, i) => (
              <Reveal as="li" key={i} delay={i * 0.06} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-navy text-brand-gold dark:bg-brand-royal/25">
                  <Icon name={e.icon} size={22} />
                </span>
                <span className="font-semibold leading-snug">{l(e.label)}</span>
              </Reveal>
            ))}
          </ul>
        </div>

        <Reveal className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-[32px] bg-brand-navy p-6 text-white shadow-card sm:p-10">
            <div aria-hidden="true" className="pointer-events-none absolute -end-24 -top-24 h-72 w-72 rounded-full border border-dashed border-brand-gold/30 motion-safe:animate-[spin_50s_linear_infinite]" />
            <div className="relative flex items-center gap-4">
              <img src={frameUrl(m, m.restFrame)} alt="" width={64} height={64} loading="lazy" className="h-16 w-16 rounded-2xl object-cover object-top ring-2 ring-brand-gold" />
              <div>
                <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{t('team.contactTitle', { name })}</h2>
                <p className="mt-1 text-white/70">{t('team.contactText')}</p>
              </div>
            </div>
            <ul className="relative mt-8 grid gap-3">
              {buttons.map((b) => (
                <li key={b.key}>
                  <a
                    href={b.href}
                    {...(b.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="group flex min-h-[64px] items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] px-4 transition-colors hover:border-brand-gold hover:bg-white/10"
                  >
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${b.key === 'whatsapp' ? 'bg-[#25D366]' : b.key === 'call' ? 'bg-brand-gold text-brand-space' : 'bg-white/15'}`}>
                      <Icon name={b.icon} size={21} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold uppercase tracking-wider text-white/55 [:root[lang=ar]_&]:tracking-normal">{b.label}</span>
                      <span dir="ltr" className="block truncate text-start font-display text-lg font-bold">{b.value}</span>
                    </span>
                    <Icon name={b.ext ? 'external' : 'arrow'} size={18} flipRtl={!b.ext} className="shrink-0 text-brand-gold transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                  </a>
                </li>
              ))}
            </ul>
            <a href={assetUrl(m.vcard)} download={`${m.id}.vcf`} className="relative mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-gold hover:text-white">
              <Icon name="users" size={17} />
              {t('team.saveContact')}
            </a>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
