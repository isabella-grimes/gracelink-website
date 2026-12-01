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
  /** Number shown in the "Happy Clients" counter, e.g. '25000'. */
  clients: '{{CLIENTS}}',

  phones: [
    { display: '053 665 2276', tel: '+966536652276', whatsapp: '966536652276' },
    { display: '055 563 0681', tel: '+966555630681', whatsapp: '966555630681' },
  ] as Phone[],

  /** Default number used by the floating WhatsApp button & hero CTA. */
  primaryWhatsapp: '966536652276',

  address: {
    street: { en: '{{OFFICE_ADDRESS}}', ar: '{{OFFICE_ADDRESS}}' } as L,
    city: { en: 'Jeddah, Saudi Arabia', ar: 'جدة، المملكة العربية السعودية' } as L,
    /** Text used for the Google Maps embed. Falls back to the city while the address is a placeholder. */
    mapQuery: '{{OFFICE_ADDRESS}}, Jeddah, Saudi Arabia',
  },

  hours: { en: '{{HOURS}}', ar: '{{HOURS}}' } as L,

  /** Spoken languages for "Bilingual Support" — {{LANGUAGES}}: confirm / extend this list. */
  languages: {
    en: 'Arabic · English · Urdu · Hindi',
    ar: 'العربية · الإنجليزية · الأردية · الهندية',
  } as L,

  iataNumber: '{{IATA_NUMBER}}',
  crNumber: '{{CR_NUMBER}}',
  vatNumber: '{{VAT_NUMBER}}',

  /** Social links. Icons only render once a real URL replaces the placeholder. */
  social: [
    { platform: 'instagram', url: '{{SOCIAL_LINKS}}' },
    { platform: 'x', url: '{{SOCIAL_LINKS}}' },
    { platform: 'facebook', url: '{{SOCIAL_LINKS}}' },
    { platform: 'tiktok', url: '{{SOCIAL_LINKS}}' },
    { platform: 'snapchat', url: '{{SOCIAL_LINKS}}' },
    { platform: 'linkedin', url: '{{SOCIAL_LINKS}}' },
  ] as { platform: SocialPlatform; url: string }[],
};

export type SocialPlatform = 'instagram' | 'x' | 'facebook' | 'tiktok' | 'snapchat' | 'linkedin' | 'youtube';
