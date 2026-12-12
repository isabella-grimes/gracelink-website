import { site } from '../data/site';
import { useLang } from '../i18n';
import { asset, assetUrl } from '../lib/assets';

/** White payment and booking-system marks (public/assets/footer/*.svg, 40px tall source). */
const PAYMENTS = [
  { id: 'mada', name: 'mada', h: 30 },
  { id: 'visa', name: 'Visa', h: 20 },
  { id: 'mastercard', name: 'Mastercard', h: 30 },
  { id: 'applepay', name: 'Apple Pay', h: 34 },
  { id: 'googlepay', name: 'Google Pay', h: 26 },
];
const SYSTEMS = [
  { id: 'amadeus', name: 'Amadeus', h: 16 },
  { id: 'sabre', name: 'Sabre', h: 20 },
  { id: 'travelport', name: 'Travelport', h: 17 },
  { id: 'travelsky', name: 'TravelSky', h: 30 },
];

function Mark({ id, name, h }: { id: string; name: string; h: number }) {
  const meta = asset(`footer/${id}.svg`);
  const ratio = meta?.width && meta?.height ? meta.width / meta.height : 3;
  return (
    <li className="flex h-12 items-center">
      <img src={assetUrl(`footer/${id}.svg`)} alt={name} title={name} width={Math.round(h * ratio)} height={h} loading="lazy" decoding="async" className="opacity-80 transition-opacity duration-300 hover:opacity-100" style={{ height: h, width: 'auto' }} />
    </li>
  );
}

/** Circular "IATA Accredited Travel Agent" seal with the agent code (decorative text ring). */
function IataSeal() {
  const { l } = useLang();
  const travel = site.iata.find((a) => a.id === 'travel');
  if (!travel) return null;
  const label = `IATA ${l(travel.type)} ${travel.code}`;
  return (
    <li className="flex items-center" title={label}>
      <span className="relative grid h-[68px] w-[68px] place-items-center rounded-full border border-white/70 text-white">
        <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 h-full w-full motion-safe:animate-[spin_40s_linear_infinite]">
          <defs>
            <path id="iata-seal-ring" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
          </defs>
          <text fill="currentColor" fontSize="8.6" fontWeight="700" letterSpacing="1.4" fontFamily="Montserrat, Inter, sans-serif">
            <textPath href="#iata-seal-ring">ACCREDITED TRAVEL AGENT · {travel.code} ·</textPath>
          </text>
        </svg>
        <img src={assetUrl('certificates/iata-logo-light.webp')} alt={label} width={34} height={20} loading="lazy" decoding="async" className="relative h-auto w-[34px]" />
      </span>
    </li>
  );
}

export function FooterBadges() {
  const { t } = useLang();
  return (
    <div className="mt-10 grid gap-8 border-t border-white/10 pt-8 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
      <div>
        <p className="font-display text-sm font-bold uppercase tracking-[0.16em] text-brand-gold [:root[lang=ar]_&]:tracking-normal">{t('footer.payments')}</p>
        <ul className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-3" dir="ltr" aria-label={t('footer.payments')}>
          {PAYMENTS.map((p) => (
            <Mark key={p.id} {...p} />
          ))}
        </ul>
      </div>
      <div>
        <p className="font-display text-sm font-bold uppercase tracking-[0.16em] text-brand-gold [:root[lang=ar]_&]:tracking-normal">{t('footer.systems')}</p>
        <ul className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3" dir="ltr" aria-label={t('footer.systems')}>
          <IataSeal />
          {SYSTEMS.map((p) => (
            <Mark key={p.id} {...p} />
          ))}
        </ul>
      </div>
    </div>
  );
}
