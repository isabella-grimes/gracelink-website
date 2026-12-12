/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  GLOBAL SITE CONTENT — edit freely.
 *  Anything written as {{SOMETHING}} is a placeholder you still need to fill in.
 *  (Search the project for "{{" to find them all; README lists every one.)
 * ─────────────────────────────────────────────────────────────────────────────
 */

/** A string in both site languages. */
export interface L {
  en: string;
  ar: string;
}

/** True while a value is still an unfilled {{PLACEHOLDER}} (or empty). */
export const isPlaceholder = (value?: string | null): boolean =>
  !value || /\{\{[^}]+\}\}/.test(value);

export interface Phone {
  /** How the number is printed on the page */
  display: string;
  /** E.164 for tel: links */
  tel: string;
  /** Digits only, international format, for https://wa.me/ links */
  whatsapp: string;
  /** What this line is for */
  label: L;
  /** schema.org contactType */
  contactType: string;
}

/** An office with its own phone lines (Contact section, footer, structured data). */
export interface OfficeContact {
  id: 'jeddah' | 'uk';
  name: L;
  /** Company name used at this office */
  company: L;
  /** ISO country code */
  country: 'SA' | 'GB';
  lines: Phone[];
  /** Optional list of services offered at this office */
  services?: L[];
}

export const site = {
  url: 'https://gracelinkgroup.com',
  name: { en: 'GraceLink Group', ar: 'مجموعة غريس لينك' } as L,
  legalName: { en: 'GraceLink Company Ltd.', ar: 'شركة غريس لينك المحدودة' } as L,
  tagline: { en: 'GraceLink — The Name You Can Trust', ar: 'غريس لينك — الاسم الذي تثق به' } as L,
  /** Other spellings people search for — told to search engines as the same business */
  alternateNames: ['GraceLink', 'Grace Link', 'Gracelink Group', 'GraceLink Travel', 'GraceLink Travel & Tourism', 'Grace Link Travel and Tourism', 'Gracelink Company Ltd', 'غريس لينك', 'جريس لينك', 'قريس لينك', 'غريس لينك للسفر والسياحة'],
  /**
   * Search engine ownership checks (optional): paste only the code from the
   * HTML-tag method, e.g. Google Search Console's content="…" value.
   * Leave '' if you verify with a DNS record instead.
   */
  searchVerification: { google: '', bing: '', yandex: '' },

  /** Years in business (used by counters and copy). */
  years: 15,
  /** Number shown in the "Happy Clients" counter (shown compact, e.g. 1M+). */
  clients: '1000000',

  /** Offices and their phone lines (Call + WhatsApp on every number). */
  offices: [
    {
      id: 'jeddah',
      name: { en: 'Jeddah Head Office', ar: 'المكتب الرئيسي في جدة' },
      company: { en: 'GraceLink Group', ar: 'مجموعة غريس لينك' },
      country: 'SA',
      lines: [
        {
          display: '+966 53 665 2276',
          tel: '+966536652276',
          whatsapp: '966536652276',
          label: { en: 'Ticketing & travel enquiries', ar: 'التذاكر واستفسارات السفر' },
          contactType: 'customer service',
        },
        {
          display: '+966 55 043 0050',
          tel: '+966550430050',
          whatsapp: '966550430050',
          label: { en: 'GraceLink Digital — Financial & Accounting Solutions', ar: 'غريس لينك الرقمية — الحلول المالية والمحاسبية' },
          contactType: 'sales',
        },
        {
          display: '+966 55 563 0681',
          tel: '+966555630681',
          whatsapp: '966555630681',
          label: { en: 'GraceLink Digital — web & software development', ar: 'غريس لينك الرقمية — تطوير المواقع والبرمجيات' },
          contactType: 'sales',
        },
      ],
    },
    {
      id: 'uk',
      name: { en: 'UK Branch', ar: 'فرع المملكة المتحدة' },
      company: { en: 'Grace Link Travel & Tourism Company Ltd.', ar: 'شركة غريس لينك للسفر والسياحة المحدودة' },
      country: 'GB',
      lines: [
        {
          display: '+44 7350 490078',
          tel: '+447350490078',
          whatsapp: '447350490078',
          label: { en: 'Call / WhatsApp', ar: 'اتصال / واتساب' },
          contactType: 'customer service',
        },
        {
          display: '+44 7454 985950',
          tel: '+447454985950',
          whatsapp: '447454985950',
          label: { en: 'Call / WhatsApp', ar: 'اتصال / واتساب' },
          contactType: 'customer service',
        },
      ],
      services: [
        { en: 'Schengen visas for UK residents — 29 countries, one visa', ar: 'تأشيرة شنغن للمقيمين في المملكة المتحدة — 29 دولة بتأشيرة واحدة' },
        { en: 'Complete file preparation', ar: 'تجهيز الملف بالكامل' },
        { en: 'Appointment booking', ar: 'حجز المواعيد' },
        { en: 'Hotel & flight reservations', ar: 'حجوزات الفنادق والطيران' },
        { en: 'Travel insurance', ar: 'تأمين السفر' },
      ],
    },
  ] as OfficeContact[],

  /** Default number used by the floating WhatsApp button & hero CTA. */
  primaryWhatsapp: '966536652276',

  address: {
    street: {
      en: 'Behind Erfan & Bagedo Hospital, 3171 Al Maahad Al Senai, Al Faisaliyyah',
      ar: 'خلف مستشفى عرفان وباقدو، 3171 شارع المعهد الصناعي، حي الفيصلية',
    } as L,
    city: { en: 'Jeddah 23442, Saudi Arabia', ar: 'جدة 23442، المملكة العربية السعودية' } as L,
    /** Parts used in structured data (JSON-LD) */
    streetAddress: { en: '3171 Al Maahad Al Senai, Al Faisaliyyah', ar: '3171 شارع المعهد الصناعي، حي الفيصلية' } as L,
    postalCode: '23442',
    /** Text used for the Google Maps embed (the business listing name + address pins the right place). */
    mapQuery: 'Grace Link Company Ltd, 3171 Al Maahad Al Senai, Al Faisaliyyah, Jeddah 23442, Saudi Arabia',
    /** "Get directions" link — the Google Business listing */
    mapLink: 'https://share.google/upwdITcHIt7XHIQPt',
  },

  hours: { en: 'Sat–Thu · 9:00 AM – 10:00 PM', ar: 'السبت – الخميس · 9:00 ص – 10:00 م' } as L,
  /** Machine-readable opening hours (structured data) */
  openingDays: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
  opens: '09:00',
  closes: '22:00',

  /** Spoken languages for "Bilingual Support" — {{LANGUAGES}}: confirm / extend this list. */
  languages: {
    en: 'Arabic · English · Urdu · Hindi',
    ar: 'العربية · الإنجليزية · الأردية · الهندية',
  } as L,

  /**
   * IATA accreditations held by Gracelink Company LTD (Jeddah). Each certificate
   * lives in public/assets/certificates/ (.jpg + .webp + .avif). Update the scans
   * and `validity` every year.
   */
  iataHolder: { en: 'Gracelink Company LTD', ar: 'شركة غريس لينك المحدودة' } as L,
  iata: [
    {
      id: 'travel',
      companyId: 'travel',
      code: '27301811',
      type: { en: 'Accredited Travel Agent', ar: 'وكيل سفر معتمد' } as L,
      model: { en: 'GoStandard', ar: 'GoStandard' } as L,
      scope: { en: 'International air passenger transportation', ar: 'النقل الجوي الدولي للركاب' } as L,
      company: { en: 'GraceLink Travel & Tourism', ar: 'غريس لينك للسفر والسياحة' } as L,
      certificate: 'certificates/iata-travel-certificate.jpg',
      validity: '2026',
    },
    {
      id: 'cargo',
      companyId: 'delivery',
      code: '71237832',
      type: { en: 'Accredited Cargo Agent', ar: 'وكيل شحن جوي معتمد' } as L,
      model: null as L | null,
      scope: { en: 'International air cargo transportation', ar: 'الشحن الجوي الدولي' } as L,
      company: { en: 'GraceLink Logistics', ar: 'غريس لينك للخدمات اللوجستية' } as L,
      certificate: 'certificates/iata-cargo-certificate.jpg',
      validity: '2026',
    },
  ],
  crNumber: '7051405004',
  vatNumber: '314175520900003',

  /** Social links. Icons only render once a real URL replaces the placeholder. */
  social: [
    { platform: 'instagram', url: 'https://www.instagram.com/gracelinktravel/' },
    { platform: 'x', url: '{{SOCIAL_LINKS}}' },
    { platform: 'facebook', url: 'https://www.facebook.com/Gracelinktravels/' },
    { platform: 'tiktok', url: '{{SOCIAL_LINKS}}' },
    { platform: 'snapchat', url: '{{SOCIAL_LINKS}}' },
    { platform: 'linkedin', url: '{{SOCIAL_LINKS}}' },
  ] as { platform: SocialPlatform; url: string }[],
};

export type SocialPlatform = 'instagram' | 'x' | 'facebook' | 'tiktok' | 'snapchat' | 'linkedin' | 'youtube';
