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
}

export const site = {
  url: 'https://gracelinkgroup.com',
  name: { en: 'GraceLink Group', ar: 'مجموعة غريس لينك' } as L,
  legalName: { en: 'GraceLink Company Ltd.', ar: 'شركة غريس لينك المحدودة' } as L,
  tagline: { en: 'GraceLink — The Name You Can Trust', ar: 'غريس لينك — الاسم الذي تثق به' } as L,

  /** Years in business (used by counters and copy). */
  years: 15,
  /** Number shown in the "Happy Clients" counter (shown compact, e.g. 1M+). */
  clients: '1000000',

  phones: [
    { display: '053 665 2276', tel: '+966536652276', whatsapp: '966536652276' },
    { display: '055 563 0681', tel: '+966555630681', whatsapp: '966555630681' },
  ] as Phone[],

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

  iataNumber: '{{IATA_NUMBER}}',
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
