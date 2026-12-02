import type { L } from './site';

/**
 * GraceLink Travel & Tourism offices worldwide — edit counts and names here.
 * The "Offices worldwide" section and its totals are built from this list.
 */
export interface OfficeCountry {
  id: string;
  /** ISO country code shown in the badge */
  code: string;
  country: L;
  /** Brand name used in that country */
  brand: L;
  offices: number;
  /** Optional note (e.g. "Headquarters") */
  note?: L;
  color: string;
}

export const officeCountries: OfficeCountry[] = [
  {
    id: 'sa',
    code: 'SA',
    country: { en: 'Saudi Arabia', ar: 'المملكة العربية السعودية' },
    brand: { en: 'GraceLink Travel & Tourism', ar: 'غريس لينك للسفر والسياحة' },
    offices: 3,
    note: { en: 'Headquarters · Jeddah', ar: 'المقر الرئيسي · جدة' },
    color: '#1FA33A',
  },
  {
    id: 'pk',
    code: 'PK',
    country: { en: 'Pakistan', ar: 'باكستان' },
    brand: { en: 'GraceLink Pakistan', ar: 'غريس لينك باكستان' },
    offices: 7,
    color: '#1E5BD8',
  },
  {
    id: 'uk',
    code: 'GB',
    country: { en: 'United Kingdom', ar: 'المملكة المتحدة' },
    brand: { en: 'GraceLink UK', ar: 'غريس لينك المملكة المتحدة' },
    offices: 3,
    color: '#D4A017',
  },
];

export const totalOffices = officeCountries.reduce((sum, c) => sum + c.offices, 0);
