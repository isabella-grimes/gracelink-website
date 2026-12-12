/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  OUR TEAM — departments and people shown on /team/ (and /ar/team/).
 *  Add a person to a department's `members` and they get a portfolio section.
 *  Photos live in /public/assets/team/<member-id>/.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import type { IconName } from './icons';
import type { CompanyId } from './companies';
import type { L } from './site';

export interface Stat {
  /** Final number (counts up on scroll) */
  value: number;
  suffix?: string;
  /** Show as 159K instead of 159,000 */
  compact?: boolean;
  label: L;
}

export interface Member {
  id: string;
  name: L;
  role: L;
  /** Short line under the name */
  tagline: L;
  stats: Stat[];
  bio: L[];
  expertise: { icon: IconName; label: L }[];
  email: string;
  /** Display form, e.g. +966 53 665 2276 */
  phoneDisplay: string;
  /** E.164, e.g. +966536652276 */
  tel: string;
  /** Digits only, international format */
  whatsapp: string;
  whatsappMessage: L;
  /** Folder under /public/assets/team/ holding f00…fNN.webp portrait frames */
  photoDir: string;
  /** Number of portrait frames (f00 … f{frames-1}) */
  frames: number;
  /** Frame index he ends on, looking at the camera */
  restFrame: number;
  /** Frames played for a blink, starting from restFrame */
  blink: number[];
  /** Downloadable contact card */
  vcard: string;
}

export interface Department {
  id: string;
  companyId: CompanyId;
  name: L;
  intro: L;
  members: Member[];
}

export const aakash: Member = {
  id: 'muhammad-aakash',
  name: { en: 'Muhammad Aakash', ar: 'محمد آكاش' },
  role: { en: 'Head of Travel & Tourism', ar: 'رئيس قسم السفر والسياحة' },
  tagline: {
    en: 'Eighteen years of turning travel plans into journeys that simply work.',
    ar: 'ثمانية عشر عامًا في تحويل خطط السفر إلى رحلات تسير بسلاسة.',
  },
  stats: [
    { value: 18, suffix: '', label: { en: 'Years of experience', ar: 'عامًا من الخبرة' } },
    { value: 159000, suffix: '+', compact: true, label: { en: 'Bookings handled', ar: 'حجز تمت إدارته' } },
    { value: 570000, suffix: '+', compact: true, label: { en: 'Travelers served', ar: 'مسافر خدمناهم' } },
  ],
  bio: [
    {
      en: 'Muhammad Aakash leads GraceLink Travel & Tourism — the IATA-accredited desk behind our air tickets, Umrah and holiday packages, visas and corporate travel. Over 18 years he and his team have handled more than 159,000 bookings for over 570,000 travelers.',
      ar: 'يقود محمد آكاش قسم غريس لينك للسفر والسياحة — المكتب المعتمد من IATA المسؤول عن تذاكر الطيران وباقات العمرة والعطلات والتأشيرات وسفر الشركات. وعلى مدى 18 عامًا أدار مع فريقه أكثر من 159 ألف حجز لأكثر من 570 ألف مسافر.',
    },
    {
      en: 'He is known for calm, fast problem-solving when plans change at the last minute, and for a simple rule: whether it is one ticket or a large Umrah or corporate group, every traveler gets the same care from the first call to the safe return home.',
      ar: 'يُعرف بهدوئه وسرعته في حل المشكلات عندما تتغير الخطط في اللحظة الأخيرة، وبقاعدة بسيطة: سواء كانت تذكرة واحدة أو مجموعة عمرة أو شركة كبيرة، يحظى كل مسافر بالعناية نفسها من أول اتصال حتى العودة إلى المنزل بسلام.',
    },
  ],
  expertise: [
    { icon: 'plane', label: { en: 'International ticketing (IATA)', ar: 'إصدار التذاكر الدولية (IATA)' } },
    { icon: 'kaaba', label: { en: 'Umrah & Hajj travel', ar: 'رحلات العمرة والحج' } },
    { icon: 'building', label: { en: 'Corporate & group travel', ar: 'سفر الشركات والمجموعات' } },
    { icon: 'passport', label: { en: 'Visas & documentation', ar: 'التأشيرات والوثائق' } },
    { icon: 'globe', label: { en: 'Holiday packages', ar: 'باقات العطلات' } },
    { icon: 'hotel', label: { en: 'Hotels & transfers', ar: 'الفنادق والتنقلات' } },
  ],
  email: 'aakash@gracelinktravel.com',
  phoneDisplay: '+966 53 665 2276',
  tel: '+966536652276',
  whatsapp: '966536652276',
  whatsappMessage: {
    en: 'Hello Aakash, I would like help planning a trip.',
    ar: 'السلام عليكم أستاذ آكاش، أرغب في المساعدة في التخطيط لرحلة.',
  },
  photoDir: 'team/muhammad-aakash',
  frames: 13,
  restFrame: 9,
  blink: [10, 11, 12, 11, 10, 9],
  vcard: 'team/muhammad-aakash/muhammad-aakash.vcf',
};

export const departments: Department[] = [
  {
    id: 'travel',
    companyId: 'travel',
    name: { en: 'Travel & Tourism Experts', ar: 'خبراء السفر والسياحة' },
    intro: {
      en: 'Ticketing, Umrah, visas and holidays — the IATA-accredited team that gets you there and back.',
      ar: 'التذاكر والعمرة والتأشيرات والعطلات — الفريق المعتمد من IATA الذي يوصلك ويعيدك بأمان.',
    },
    members: [aakash],
  },
  {
    id: 'labayak',
    companyId: 'labayak',
    name: { en: 'Umrah Services Team', ar: 'فريق خدمات العمرة' },
    intro: { en: 'Labayak — guiding pilgrims from visa to Haram.', ar: 'لبّيك — نرافق المعتمرين من التأشيرة حتى الحرم.' },
    members: [],
  },
  {
    id: 'digital',
    companyId: 'digital',
    name: { en: 'Digital & Finance Team', ar: 'الفريق الرقمي والمالي' },
    intro: { en: 'Web, marketing, design and accounting solutions.', ar: 'حلول المواقع والتسويق والتصميم والمحاسبة.' },
    members: [],
  },
  {
    id: 'delivery',
    companyId: 'delivery',
    name: { en: 'Logistics Team', ar: 'فريق الخدمات اللوجستية' },
    intro: { en: 'IATA-accredited air cargo, freight and delivery.', ar: 'شحن جوي معتمد من IATA وشحن وتوصيل.' },
    members: [],
  },
  {
    id: 'repairing',
    companyId: 'repairing',
    name: { en: 'Repair & Maintenance Team', ar: 'فريق الإصلاح والصيانة' },
    intro: { en: 'AC, electrical, plumbing and home care specialists.', ar: 'متخصصو التكييف والكهرباء والسباكة والعناية بالمنازل.' },
    members: [],
  },
];
