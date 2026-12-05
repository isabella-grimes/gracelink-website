import type { CompanyId } from './companies';
import type { L } from './site';

/** Pins shown on the hero globe. */
export interface GlobeLocation {
  id: string;
  name: L;
  /** Second line in the tooltip */
  detail: L;
  lat: number;
  lon: number;
  kind: 'hq' | 'saudi' | 'market';
  /** Which GraceLink companies serve this location */
  services: CompanyId[];
}

export const locations: GlobeLocation[] = [
  { id: 'jeddah', name: { en: 'Jeddah', ar: 'جدة' }, detail: { en: 'Head Office · 3 offices in Saudi Arabia', ar: 'المكتب الرئيسي · 3 مكاتب في السعودية' }, lat: 21.4858, lon: 39.1925, kind: 'hq', services: ['travel', 'labayak', 'digital', 'delivery', 'repairing'] },
  { id: 'makkah', name: { en: 'Makkah', ar: 'مكة المكرمة' }, detail: { en: 'Umrah ground services', ar: 'خدمات العمرة الميدانية' }, lat: 21.3891, lon: 39.8579, kind: 'saudi', services: ['labayak', 'travel'] },
  { id: 'madinah', name: { en: 'Madinah', ar: 'المدينة المنورة' }, detail: { en: 'Ziyarah & hotel stays', ar: 'الزيارة والإقامة الفندقية' }, lat: 24.5247, lon: 39.5692, kind: 'saudi', services: ['labayak', 'travel'] },
  { id: 'riyadh', name: { en: 'Riyadh', ar: 'الرياض' }, detail: { en: 'Travel & digital clients', ar: 'عملاء السفر والخدمات الرقمية' }, lat: 24.7136, lon: 46.6753, kind: 'saudi', services: ['travel', 'digital'] },
  { id: 'dammam', name: { en: 'Dammam', ar: 'الدمام' }, detail: { en: 'Travel & digital clients', ar: 'عملاء السفر والخدمات الرقمية' }, lat: 26.4207, lon: 50.0888, kind: 'saudi', services: ['travel', 'digital'] },

  { id: 'pakistan', name: { en: 'Pakistan', ar: 'باكستان' }, detail: { en: 'GraceLink Pakistan · 7 offices', ar: 'غريس لينك باكستان · 7 مكاتب' }, lat: 24.8607, lon: 67.0011, kind: 'market', services: ['labayak', 'travel'] },
  { id: 'india', name: { en: 'India', ar: 'الهند' }, detail: { en: 'Pilgrims & travellers', ar: 'المعتمرون والمسافرون' }, lat: 28.6139, lon: 77.209, kind: 'market', services: ['labayak', 'travel'] },
  { id: 'bangladesh', name: { en: 'Bangladesh', ar: 'بنغلاديش' }, detail: { en: 'Pilgrims & travellers', ar: 'المعتمرون والمسافرون' }, lat: 23.8103, lon: 90.4125, kind: 'market', services: ['labayak', 'travel'] },
  { id: 'indonesia', name: { en: 'Indonesia', ar: 'إندونيسيا' }, detail: { en: 'Pilgrims & travellers', ar: 'المعتمرون والمسافرون' }, lat: -6.2088, lon: 106.8456, kind: 'market', services: ['labayak', 'travel'] },
  { id: 'malaysia', name: { en: 'Malaysia', ar: 'ماليزيا' }, detail: { en: 'Pilgrims & travellers', ar: 'المعتمرون والمسافرون' }, lat: 3.139, lon: 101.6869, kind: 'market', services: ['labayak', 'travel'] },
  { id: 'egypt', name: { en: 'Egypt', ar: 'مصر' }, detail: { en: 'Pilgrims & travellers', ar: 'المعتمرون والمسافرون' }, lat: 30.0444, lon: 31.2357, kind: 'market', services: ['labayak', 'travel'] },
  { id: 'uk', name: { en: 'United Kingdom', ar: 'المملكة المتحدة' }, detail: { en: 'GraceLink UK · 3 offices · Schengen visas', ar: 'غريس لينك المملكة المتحدة · 3 مكاتب · تأشيرات شنغن' }, lat: 51.5074, lon: -0.1278, kind: 'market', services: ['labayak', 'travel', 'digital'] },
];

/** Animated flight arcs: [from, to] location ids. */
export const flightArcs: [string, string][] = [
  ['pakistan', 'jeddah'],
  ['india', 'jeddah'],
  ['bangladesh', 'madinah'],
  ['indonesia', 'jeddah'],
  ['malaysia', 'madinah'],
  ['egypt', 'jeddah'],
  ['uk', 'madinah'],
];

/** Where the camera flies to on scroll (central Saudi Arabia, slightly toward Jeddah). */
export const saudiFocus = { lat: 23.2, lon: 43.5 };
