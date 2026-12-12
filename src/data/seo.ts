import { companies } from './companies';
import { isPlaceholder, site } from './site';
import { departments } from './team';

/** Per-language <head> metadata. Used at build time (vite.config.ts) and at runtime. */
export const seo = {
  en: {
    path: '/',
    lang: 'en',
    dir: 'ltr',
    locale: 'en_US',
    title: 'GraceLink Group — The Name You Can Trust | Travel, Umrah, Digital, Logistics & Maintenance in Jeddah',
    description:
      'GraceLink Group: 15 years of trusted service from Jeddah. IATA-accredited travel & tourism, Labayak Umrah services, GraceLink Digital, IATA-accredited air cargo with GraceLink Logistics, and GraceLink Repair & Maintenance — one group, every service.',
  },
  ar: {
    path: '/ar/',
    lang: 'ar',
    dir: 'rtl',
    locale: 'ar_SA',
    title: 'مجموعة غريس لينك — الاسم الذي تثق به | سفر وعمرة وخدمات رقمية ولوجستية وصيانة في جدة',
    description:
      'مجموعة غريس لينك: 15 عامًا من الخدمة الموثوقة من جدة. سفر وسياحة معتمدة من IATA، خدمات العمرة من لبّيك، غريس لينك الرقمية، شحن جوي معتمد من IATA مع غريس لينك للخدمات اللوجستية، والإصلاح والصيانة — مجموعة واحدة لكل خدماتك.',
  },
} as const;

export type Lang = keyof typeof seo;

/** <head> metadata for the Our Team page (/team/ and /ar/team/). */
export const teamSeo = {
  en: {
    ...seo.en,
    path: '/team/',
    title: 'Our Team — GraceLink Group | Travel & Tourism Experts in Jeddah',
    description:
      'Meet the people behind GraceLink Group. Muhammad Aakash, Head of Travel & Tourism: 18 years of experience, 159K+ bookings handled and 570K+ travelers served. Call, WhatsApp or email directly.',
  },
  ar: {
    ...seo.ar,
    path: '/ar/team/',
    title: 'فريقنا — مجموعة غريس لينك | خبراء السفر والسياحة في جدة',
    description:
      'تعرّف على فريق مجموعة غريس لينك. محمد آكاش، رئيس قسم السفر والسياحة: 18 عامًا من الخبرة وأكثر من 159 ألف حجز و570 ألف مسافر. تواصل مباشرة عبر الاتصال أو واتساب أو البريد.',
  },
} as const;

export const pageSeo = (page: 'home' | 'team', lang: Lang) => (page === 'team' ? teamSeo : seo)[lang];

export const ogImage = `${site.url}/og-image.jpg`;

/**
 * schema.org JSON-LD for the group and its companies.
 * @param resolveAsset maps a path under /assets/ to the file that really exists
 *        (any format), or null — so JSON-LD never points at a missing logo.
 */
/** IATA accreditation (code + credential) for the company that holds it, if any. */
function iataCredential(companyId: string) {
  const a = site.iata.find((x) => x.companyId === companyId);
  if (!a) return {};
  return {
    identifier: { '@type': 'PropertyValue', propertyID: 'IATA', value: a.code },
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: `IATA ${a.type.en}`,
      identifier: a.code,
      name: `IATA ${a.type.en} ${a.code} — ${site.iataHolder.en}`,
      recognizedBy: { '@type': 'Organization', name: 'International Air Transport Association (IATA)' },
    },
  };
}

export function buildJsonLd(lang: Lang, resolveAsset: (rel: string) => string | null = (rel) => rel) {
  const assetUrl = (rel: string) => {
    const found = resolveAsset(rel);
    return found ? `${site.url}/assets/${found}` : undefined;
  };
  const l = (v: { en: string; ar: string }) => v[lang];
  const jeddah = site.offices.find((o) => o.id === 'jeddah')!;
  const uk = site.offices.find((o) => o.id === 'uk');
  const telephones = jeddah.lines.map((p) => p.tel);
  const address = {
    '@type': 'PostalAddress',
    ...(isPlaceholder(site.address.street.en) ? {} : { streetAddress: l(site.address.streetAddress) }),
    addressLocality: lang === 'ar' ? 'جدة' : 'Jeddah',
    postalCode: site.address.postalCode,
    addressCountry: 'SA',
  };
  const openingHoursSpecification = {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: site.openingDays,
    opens: site.opens,
    closes: site.closes,
  };
  const sameAs = site.social.filter((s) => !isPlaceholder(s.url)).map((s) => s.url);

  const subOrganization = companies.map((c) => {
    const base = {
      '@type': c.id === 'travel' ? 'TravelAgency' : 'Organization',
      '@id': `${site.url}/#${c.id}`,
      name: l(c.name),
      alternateName: c.id === 'travel' ? undefined : c.name[lang === 'en' ? 'ar' : 'en'],
      description: l(c.pitch),
      logo: assetUrl(c.logo),
      telephone: `+${c.whatsapp}`,
      ...(isPlaceholder(c.url) ? {} : { url: c.url }),
      parentOrganization: { '@id': `${site.url}/#organization` },
    };
    if (c.id === 'travel') {
      return {
        ...base,
        address,
        areaServed: 'SA',
        priceRange: '$$',
        openingHoursSpecification,
        image: `${site.url}/og-image.jpg`,
        ...iataCredential(c.id),
      };
    }
    return { ...base, ...iataCredential(c.id) };
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${site.url}/#organization`,
    name: l(site.name),
    legalName: l(site.legalName),
    alternateName: site.name[lang === 'en' ? 'ar' : 'en'],
    slogan: l(site.tagline),
    url: site.url + seo[lang].path,
    logo: assetUrl('logos/gracelink-group.svg'),
    image: ogImage,
    telephone: telephones[0],
    openingHoursSpecification,
    contactPoint: site.offices.flatMap((o) =>
      o.lines.map((p) => ({
        '@type': 'ContactPoint',
        telephone: p.tel,
        contactType: p.contactType,
        description: p.label.en,
        areaServed: o.country,
        availableLanguage: ['Arabic', 'English', 'Urdu', 'Hindi'],
      })),
    ),
    ...(uk
      ? {
          department: {
            '@type': 'TravelAgency',
            '@id': `${site.url}/#uk-branch`,
            name: l(uk.company),
            alternateName: 'GraceLink UK',
            telephone: uk.lines.map((p) => p.tel),
            address: { '@type': 'PostalAddress', addressCountry: 'GB' },
            areaServed: 'GB',
            ...(uk.services ? { knowsAbout: uk.services.map((s) => s.en) } : {}),
          },
        }
      : {}),
    address,
    ...(sameAs.length ? { sameAs } : {}),
    ...(isPlaceholder(site.vatNumber) ? {} : { vatID: site.vatNumber }),
    ...(isPlaceholder(site.crNumber) ? {} : { identifier: { '@type': 'PropertyValue', propertyID: 'Commercial Registration (CR)', value: site.crNumber } }),
    ...(isPlaceholder(site.address.mapLink) ? {} : { hasMap: site.address.mapLink }),
    subOrganization,
  };
}

/** schema.org ProfilePage for /team/: each team member as a Person working for their company. */
export function buildTeamJsonLd(lang: Lang, resolveAsset: (rel: string) => string | null = (rel) => rel) {
  const l = (v: { en: string; ar: string }) => v[lang];
  const people = departments.flatMap((d) =>
    d.members.map((m) => {
      const photo = resolveAsset(`${m.photoDir}/portrait.jpg`);
      return {
        '@type': 'Person',
        '@id': `${site.url}/team/#${m.id}`,
        name: l(m.name),
        jobTitle: l(m.role),
        description: l(m.bio[0]),
        email: `mailto:${m.email}`,
        telephone: m.tel,
        ...(photo ? { image: `${site.url}/assets/${photo}` } : {}),
        knowsAbout: m.expertise.map((e) => e.label.en),
        worksFor: { '@id': `${site.url}/#${d.companyId}` },
      };
    }),
  );
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${site.url}${teamSeo[lang].path}`,
    url: `${site.url}${teamSeo[lang].path}`,
    name: teamSeo[lang].title,
    description: teamSeo[lang].description,
    inLanguage: lang,
    isPartOf: { '@id': `${site.url}/#organization` },
    mainEntity: people.length === 1 ? people[0] : { '@type': 'ItemList', itemListElement: people.map((p, i) => ({ '@type': 'ListItem', position: i + 1, item: p })) },
  };
}
