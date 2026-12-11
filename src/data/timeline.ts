import type { IconName } from './icons';
import type { L } from './site';

/**
 * Group timeline, starting 2010 (Year 1).
 * `year`: calendar year shown on the card ('' hides the year line).
 * `stage`: "Year N" label in the card corner (null hides it).
 */
export interface Milestone {
  id: string;
  /** Position in the group's story (Year 1 … Year 15). Leave null if unknown. */
  stage: number | null;
  year: string;
  /** Optional label instead of a year (e.g. "Today") */
  yearLabel?: L;
  title: L;
  text: L;
  icon: IconName;
}

export const milestones: Milestone[] = [
  {
    id: 'founded',
    stage: 1,
    year: '2010',
    title: { en: 'GraceLink Travel & Tourism founded in Jeddah', ar: 'تأسيس غريس لينك للسفر والسياحة في جدة' },
    text: {
      en: 'Opened as a travel and government-services office — tickets, visas and official paperwork under one roof.',
      ar: 'بدأنا مكتبًا للسفر والخدمات الحكومية — تذاكر وتأشيرات ومعاملات رسمية تحت سقف واحد.',
    },
    icon: 'building',
  },
  {
    id: 'digital',
    stage: 2,
    year: '2011',
    title: { en: 'Launch of GraceLink Digital', ar: 'إطلاق غريس لينك الرقمية' },
    text: {
      en: 'A digital agency for content, online stores, campaigns and brand identity — growing Saudi brands.',
      ar: 'وكالة رقمية للمحتوى والمتاجر الإلكترونية والحملات والهويات — تنمّي العلامات السعودية.',
    },
    icon: 'monitor',
  },
  {
    id: 'delivery',
    stage: 3,
    year: '2012',
    title: { en: 'Launch of GraceLink Logistics', ar: 'إطلاق غريس لينك للخدمات اللوجستية' },
    text: {
      en: 'Storage, shipping and distribution solutions, plus fast courier and document delivery.',
      ar: 'حلول التخزين والشحن والتوزيع، إلى جانب التوصيل السريع للطرود والمستندات.',
    },
    icon: 'truck',
  },
  {
    id: 'iata',
    stage: 4,
    year: '2013',
    title: { en: 'IATA cargo accreditation', ar: 'اعتماد IATA للشحن الجوي' },
    text: {
      en: 'GraceLink Logistics became an IATA Accredited Cargo Agent, selling and handling international air cargo.',
      ar: 'أصبحت غريس لينك للخدمات اللوجستية وكيل شحن جوي معتمدًا من IATA، لبيع ومناولة الشحن الجوي الدولي.',
    },
    icon: 'award',
  },
  {
    id: 'repairing',
    stage: 5,
    year: '2014',
    title: { en: 'Launch of GraceLink Repair & Maintenance', ar: 'إطلاق غريس لينك للإصلاح والصيانة' },
    text: {
      en: 'Maintenance for homes, offices and facilities — HVAC, electrical, plumbing, cleaning and emergency support.',
      ar: 'صيانة المنازل والمكاتب والمرافق — التكييف والكهرباء والسباكة والتنظيف والدعم الطارئ.',
    },
    icon: 'tools',
  },
  {
    id: 'labayak',
    stage: 6,
    year: '2015',
    title: { en: 'Launch of Labayak Umrah Services', ar: 'إطلاق لبّيك لخدمات العمرة' },
    text: {
      en: 'Complete Umrah journeys for pilgrims from around the world — flights, hotels and transport.',
      ar: 'رحلات عمرة متكاملة لضيوف الرحمن من حول العالم — طيران وفنادق ومواصلات.',
    },
    icon: 'kaaba',
  },
  {
    id: 'today',
    stage: null,
    year: '2026',
    yearLabel: { en: '2026 · Today', ar: '2026 · اليوم' },
    title: { en: 'Five companies, one trusted name', ar: 'خمس شركات، واسم واحد موثوق' },
    text: {
      en: 'Serving families, pilgrims and businesses from Jeddah — travel, Umrah, digital, logistics and maintenance.',
      ar: 'نخدم العائلات وضيوف الرحمن والشركات من جدة — سفر وعمرة وخدمات رقمية ولوجستية وصيانة.',
    },
    icon: 'sparkle',
  },
];
