import type { IconName } from './icons';
import type { L } from './site';

/**
 * Group timeline — Year 1 → Year 15.
 * `year`: calendar year shown on the card. Leave it as '' to hide the year line
 * (used for milestones whose exact year hasn't been confirmed yet).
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
    id: 'iata',
    stage: null,
    year: '',
    title: { en: 'IATA accreditation', ar: 'الحصول على اعتماد IATA' },
    text: {
      en: 'Accredited by the International Air Transport Association, issuing tickets directly on airline systems.',
      ar: 'اعتماد الاتحاد الدولي للنقل الجوي، لنصدر التذاكر مباشرة على أنظمة شركات الطيران.',
    },
    icon: 'award',
  },
  {
    id: 'digital',
    stage: null,
    year: '',
    title: { en: 'Launch of GraceLink Digital', ar: 'إطلاق غريس لينك الرقمية' },
    text: {
      en: 'A digital agency for content, online stores, campaigns and brand identity — growing Saudi brands.',
      ar: 'وكالة رقمية للمحتوى والمتاجر الإلكترونية والحملات والهويات — تنمّي العلامات السعودية.',
    },
    icon: 'monitor',
  },
  {
    id: 'delivery',
    stage: null,
    year: '',
    title: { en: 'Launch of GraceLink Logistics', ar: 'إطلاق غريس لينك للخدمات اللوجستية' },
    text: {
      en: 'Storage, shipping and distribution solutions, plus fast courier and document delivery.',
      ar: 'حلول التخزين والشحن والتوزيع، إلى جانب التوصيل السريع للطرود والمستندات.',
    },
    icon: 'truck',
  },
  {
    id: 'repairing',
    stage: null,
    year: '',
    title: { en: 'Launch of GraceLink Repair & Maintenance', ar: 'إطلاق غريس لينك للإصلاح والصيانة' },
    text: {
      en: 'Maintenance for homes, offices and facilities — HVAC, electrical, plumbing, cleaning and emergency support.',
      ar: 'صيانة المنازل والمكاتب والمرافق — التكييف والكهرباء والسباكة والتنظيف والدعم الطارئ.',
    },
    icon: 'tools',
  },
  {
    id: 'labayak',
    stage: null,
    year: '',
    title: { en: 'Launch of Labayak Umrah Services', ar: 'إطلاق لبّيك لخدمات العمرة' },
    text: {
      en: 'Complete Umrah journeys for pilgrims from around the world — flights, hotels and transport.',
      ar: 'رحلات عمرة متكاملة لضيوف الرحمن من حول العالم — طيران وفنادق ومواصلات.',
    },
    icon: 'kaaba',
  },
  {
    id: 'today',
    stage: 15,
    year: '',
    yearLabel: { en: 'Today', ar: 'اليوم' },
    title: { en: 'Five companies, one trusted name', ar: 'خمس شركات، واسم واحد موثوق' },
    text: {
      en: 'Serving families, pilgrims and businesses from Jeddah — travel, Umrah, digital, logistics and maintenance.',
      ar: 'نخدم العائلات وضيوف الرحمن والشركات من جدة — سفر وعمرة وخدمات رقمية ولوجستية وصيانة.',
    },
    icon: 'sparkle',
  },
];
