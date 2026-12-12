import { companies } from './companies';
import { isPlaceholder, site } from './site';
import type { Route } from '../lib/page';
import { departments, type Department, type Member } from './team';

/** Per-language <head> metadata. Used at build time (vite.config.ts) and at runtime. */
export const seo = {
  en: {
    path: '/',
    lang: 'en',
    dir: 'ltr',
    locale: 'en_US',
    title: 'GraceLink | IATA Travel Agency & Tourism in Jeddah, Saudi Arabia',
    description:
      'IATA-accredited travel agency in Jeddah since 2010 — flights, Umrah packages, visas, hotels & holidays. GraceLink Group: one trusted name for travel & tourism.',
  },
  ar: {
    path: '/ar/',
    lang: 'ar',
    dir: 'rtl',
    locale: 'ar_SA',
    title: 'غريس لينك | وكالة سفر وسياحة معتمدة من IATA في جدة، السعودية',
    description:
      'وكالة سفر وسياحة معتمدة من IATA في جدة منذ 2010: تذاكر طيران، باقات عمرة، تأشيرات، فنادق وعطلات. مجموعة غريس لينك — الاسم الذي تثق به.',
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

export const findMember = (id?: string): { member: Member; department: Department } | undefined => {
  for (const department of departments) {
    const member = department.members.find((x) => x.id === id);
    if (member) return { member, department };
  }
  return undefined;
};

/** <head> metadata for an expert's own page (/team/<id>/). */
function memberSeo(id: string | undefined, lang: Lang) {
  const found = findMember(id);
  if (!found) return teamSeo[lang];
  const { member: m, department: d } = found;
  const stats = m.stats.map((s) => `${s.compact ? `${Math.round(s.value / 1000)}K` : s.value}${s.suffix ?? ''} ${s.label[lang].toLowerCase()}`).join(lang === 'ar' ? '، ' : ', ');
  return {
    ...seo[lang],
    path: `${lang === 'ar' ? '/ar' : ''}/team/${m.id}/`,
    title: lang === 'ar' ? `${m.name.ar} — ${m.role.ar} | مجموعة غريس لينك` : `${m.name.en} — ${m.role.en} | GraceLink Group`,
    description: `${m.name[lang]}${lang === 'ar' ? '، ' : ', '}${m.role[lang]} — ${d.name[lang]}: ${stats}. ${m.tagline[lang]}`,
  };
}

/** Metadata for any page; accepts a page name or a full route (for expert pages). */
export const pageSeo = (route: Route | Route['page'], lang: Lang) => {
  const r: Route = typeof route === 'string' ? { page: route } : route;
  if (r.page === 'member') return memberSeo(r.memberId, lang);
  return (r.page === 'team' ? teamSeo : seo)[lang];
};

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
        alternateName: site.alternateNames.filter((n) => /travel|سفر/i.test(n)),
        url: site.url + seo[lang].path,
        address,
        areaServed: [{ '@type': 'Country', name: 'Saudi Arabia' }, { '@type': 'City', name: 'Jeddah' }],
        priceRange: '$$',
        openingHoursSpecification,
        image: `${site.url}/og-image.jpg`,
        ...(isPlaceholder(site.address.mapLink) ? {} : { hasMap: site.address.mapLink }),
        ...(sameAs.length ? { sameAs } : {}),
        knowsAbout: c.services.map((s) => s.label.en),
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: lang === 'ar' ? 'خدمات السفر والسياحة' : 'Travel & tourism services',
          itemListElement: c.services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: l(s.label) } })),
        },
        ...iataCredential(c.id),
      };
    }
    return { ...base, ...iataCredential(c.id) };
  });

  const organization = {
    '@type': 'Organization',
    '@id': `${site.url}/#organization`,
    name: l(site.name),
    legalName: l(site.legalName),
    alternateName: [...new Set([site.name[lang === 'en' ? 'ar' : 'en'], ...site.alternateNames])],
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

  // WebSite tells search engines the site's name ("GraceLink") and its other spellings
  const website = {
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    url: `${site.url}/`,
    name: 'GraceLink',
    alternateName: [l(site.name), ...site.alternateNames.filter((n) => n !== 'GraceLink')],
    inLanguage: ['en', 'ar'],
    publisher: { '@id': `${site.url}/#organization` },
  };
  return { '@context': 'https://schema.org', '@graph': [organization, website] };
}

/**
 * schema.org for the team pages: /team/ is a CollectionPage listing every expert
 * (linking to their pages); /team/<id>/ is a ProfilePage about that Person.
 */
export function buildTeamJsonLd(lang: Lang, resolveAsset: (rel: string) => string | null = (rel) => rel, route: Route = { page: 'team' }) {
  const l = (v: { en: string; ar: string }) => v[lang];
  const prefix = lang === 'ar' ? '/ar' : '';
  const person = (m: Member, d: Department) => {
    const photo = resolveAsset(`${m.photoDir}/portrait.jpg`);
    return {
      '@type': 'Person',
      '@id': `${site.url}/team/${m.id}/#person`,
      url: `${site.url}${prefix}/team/${m.id}/`,
      name: l(m.name),
      jobTitle: l(m.role),
      description: l(m.bio[0]),
      email: `mailto:${m.email}`,
      telephone: m.tel,
      ...(photo ? { image: `${site.url}/assets/${photo}` } : {}),
      knowsAbout: m.expertise.map((e) => e.label.en),
      worksFor: { '@id': `${site.url}/#${d.companyId}` },
    };
  };
  const meta = pageSeo(route, lang);
  const base = {
    '@context': 'https://schema.org',
    '@id': `${site.url}${meta.path}`,
    url: `${site.url}${meta.path}`,
    name: meta.title,
    description: meta.description,
    inLanguage: lang,
    isPartOf: { '@id': `${site.url}/#organization` },
  };
  const found = route.page === 'member' ? findMember(route.memberId) : undefined;
  const crumbs = [
    { name: l(site.name), url: `${site.url}${prefix}/` },
    { name: teamSeo[lang].title.split(' — ')[0], url: `${site.url}${prefix}/team/` },
    ...(found ? [{ name: l(found.member.name), url: `${site.url}${prefix}/team/${found.member.id}/` }] : []),
  ];
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.url })),
  };
  if (found) return { ...base, '@type': 'ProfilePage', breadcrumb, mainEntity: person(found.member, found.department) };
  const people = departments.flatMap((d) => d.members.map((m) => person(m, d)));
  return {
    ...base,
    '@type': 'CollectionPage',
    breadcrumb,
    mainEntity: { '@type': 'ItemList', itemListElement: people.map((p, i) => ({ '@type': 'ListItem', position: i + 1, item: p })) },
  };
}
