import type { IconName } from './icons';
import type { L } from './site';

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  THE COMPANIES OF GRACELINK GROUP — edit text, services and links here.
 *  Logo paths are relative to /public/assets/.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type CompanyId = 'travel' | 'labayak' | 'digital' | 'delivery' | 'repairing';

export interface Service {
  icon: IconName;
  label: L;
}

export interface ServiceGroup {
  title: L;
  items: L[];
  icon?: IconName;
}

export interface Company {
  id: CompanyId;
  name: L;
  /** Short name for chips, dropdowns and the 3D placeholder */
  short: L;
  logo: string;
  /** Main brand colour — drives scene lighting, glows and accents */
  color: string;
  /** Secondary accent colour */
  accent: string;
  /** Small label above the name (e.g. "Flagship · IATA Accredited Travel Agent") */
  eyebrow: L;
  /** One-line pitch */
  pitch: L;
  /** Optional italic tagline */
  tagline?: L;
  services: Service[];
  /** Richer, titled lists (Digital's four columns) */
  serviceGroups?: ServiceGroup[];
  /** Headline numbers (Digital) */
  stats?: { value: string; label: L }[];
  /** Partner ids (see partners.ts) shown as "Government e-services" chips */
  govServices?: string[];
  /** Partner ids shown as "Bank services liaison" */
  bankServices?: string[];
  /** Highlight badge (e.g. Tabby & Tamara) */
  badge?: { label: L; partners: string[] };
  /** External site — leave as {{COMPANY_URL}} to hide the button */
  url: string;
  /** Label for the website button */
  urlLabel?: L;
  /** WhatsApp number (digits, intl format) for this company */
  whatsapp: string;
  /** Prefilled WhatsApp message */
  whatsappMessage: L;
  /** Which animated 3D accent the showcase uses */
  scene: 'globe' | 'kaaba' | 'chevrons' | 'truck' | 'roof';
}

export const companies: Company[] = [
  {
    id: 'travel',
    name: { en: 'GraceLink Travel & Tourism', ar: 'غريس لينك للسفر والسياحة' },
    short: { en: 'Travel & Tourism', ar: 'السفر والسياحة' },
    logo: 'logos/gracelink-travel.svg',
    color: '#1E5BD8',
    accent: '#D4A017',
    eyebrow: { en: 'Flagship · IATA Accredited Travel Agent', ar: 'الشركة الرائدة · وكيل سفر معتمد من IATA' },
    pitch: {
      en: 'Tickets, hotels, Umrah, visas and government e-services — handled end-to-end by one trusted office in Jeddah.',
      ar: 'تذاكر وفنادق وعمرة وتأشيرات وخدمات حكومية إلكترونية — ننجزها لك بالكامل من مكتب واحد موثوق في جدة.',
    },
    services: [
      { icon: 'plane', label: { en: 'Flight ticketing (IATA)', ar: 'إصدار تذاكر الطيران (IATA)' } },
      { icon: 'hotel', label: { en: 'Hotel booking', ar: 'حجوزات الفنادق' } },
      { icon: 'kaaba', label: { en: 'Umrah & tourism packages', ar: 'باقات العمرة والسياحة' } },
      { icon: 'passport', label: { en: 'Visa services', ar: 'خدمات التأشيرات' } },
    ],
    govServices: [
      'absher', 'muqeem', 'qiwa', 'mudad', 'jawazat', 'spl-saudi-post',
      'sadad', 'amanat-jeddah', 'saudi-electricity', 'ministry-of-transport',
    ],
    bankServices: ['snb', 'sab', 'alrajhi', 'riyad-bank'],
    badge: {
      label: { en: 'Now Available: Tabby & Tamara', ar: 'متوفر الآن: تابي وتمارا' },
      partners: ['tabby', 'tamara'],
    },
    url: '{{COMPANY_URL}}',
    whatsapp: '966536652276',
    whatsappMessage: {
      en: 'Hello GraceLink, I would like to enquire about GraceLink Travel & Tourism services.',
      ar: 'السلام عليكم، أرغب في الاستفسار عن خدمات غريس لينك للسفر والسياحة.',
    },
    scene: 'globe',
  },
  {
    id: 'labayak',
    name: { en: 'Labayak — Umrah Services', ar: 'لبّيك — خدمات العمرة' },
    short: { en: 'Labayak', ar: 'لبّيك' },
    logo: 'logos/labayak.svg',
    color: '#C9A24B',
    accent: '#1B2A6B',
    eyebrow: { en: 'Powered by GraceLink', ar: 'بدعم من غريس لينك' },
    pitch: {
      en: 'Complete Umrah journeys for pilgrims from around the world — from the first booking to the last farewell.',
      ar: 'رحلات عمرة متكاملة لضيوف الرحمن من حول العالم — من أول حجز حتى لحظة الوداع.',
    },
    tagline: { en: 'A Spiritual Journey… Served With Faith', ar: 'رحلة روحانية… بخدمة إيمانية' },
    services: [
      { icon: 'kaaba', label: { en: 'Umrah Packages', ar: 'باقات العمرة' } },
      { icon: 'plane', label: { en: 'Flight Bookings', ar: 'حجوزات الطيران' } },
      { icon: 'hotel', label: { en: 'Hotel Stays', ar: 'الإقامة الفندقية' } },
      { icon: 'bus', label: { en: 'Transportation', ar: 'المواصلات والتنقلات' } },
    ],
    url: 'https://labayak.com',
    urlLabel: { en: 'Visit labayak.com', ar: 'زيارة labayak.com' },
    whatsapp: '966536652276',
    whatsappMessage: {
      en: 'Hello, I would like to enquire about Labayak Umrah packages.',
      ar: 'السلام عليكم، أرغب في الاستفسار عن باقات العمرة من لبّيك.',
    },
    scene: 'kaaba',
  },
  {
    id: 'digital',
    name: { en: 'GraceLink Digital', ar: 'غريس لينك الرقمية' },
    short: { en: 'Digital', ar: 'الرقمية' },
    logo: 'logos/gracelink-digital.svg',
    color: '#1FA33A',
    accent: '#0E7A27',
    eyebrow: { en: 'Your Partner in Digital Success', ar: 'شريكك في النجاح الرقمي' },
    pitch: {
      en: 'Content, stores, campaigns and brands that sell — built in Saudi Arabia for brands everywhere.',
      ar: 'محتوى ومتاجر وحملات وهويات تبيع — نصنعها في السعودية لعلامات تجارية حول العالم.',
    },
    stats: [
      { value: '30+', label: { en: 'Brands', ar: 'علامة تجارية' } },
      { value: '$10M+', label: { en: 'Revenue generated', ar: 'إيرادات حققناها لعملائنا' } },
      { value: 'KSA', label: { en: 'Saudi Based, Global Impact', ar: 'مقرنا السعودية، وأثرنا عالمي' } },
    ],
    services: [
      { icon: 'camera', label: { en: 'Content Creation', ar: 'صناعة المحتوى' } },
      { icon: 'monitor', label: { en: 'Web Design', ar: 'تصميم المواقع' } },
      { icon: 'megaphone', label: { en: 'Digital Marketing', ar: 'التسويق الرقمي' } },
      { icon: 'palette', label: { en: 'Brand Identity', ar: 'الهوية التجارية' } },
      { icon: 'bank', label: { en: 'Financial & Accounting Solutions', ar: 'الحلول المالية والمحاسبية' } },
    ],
    serviceGroups: [
      {
        icon: 'camera',
        title: { en: 'Content Creation', ar: 'صناعة المحتوى' },
        items: [
          { en: 'Product shoots', ar: 'تصوير المنتجات' },
          { en: 'Brand photography', ar: 'التصوير الاحترافي للعلامات' },
          { en: 'Creative video ads', ar: 'إعلانات فيديو إبداعية' },
          { en: 'Social content', ar: 'محتوى منصات التواصل' },
        ],
      },
      {
        icon: 'monitor',
        title: { en: 'Web Design', ar: 'تصميم المواقع' },
        items: [
          { en: 'Shopify & Salla stores', ar: 'متاجر شوبيفاي وسلة' },
          { en: 'WordPress & custom', ar: 'ووردبريس ومواقع مخصصة' },
          { en: 'UX / UI', ar: 'تجربة وواجهة المستخدم' },
          { en: 'Conversion optimisation', ar: 'تحسين معدلات التحويل' },
        ],
      },
      {
        icon: 'megaphone',
        title: { en: 'Digital Marketing', ar: 'التسويق الرقمي' },
        items: [
          { en: 'Social strategy', ar: 'استراتيجية التواصل الاجتماعي' },
          { en: 'Paid ads — Meta, Google, TikTok', ar: 'إعلانات ممولة — ميتا وجوجل وتيك توك' },
          { en: 'Funnels & CRO', ar: 'مسارات البيع وتحسين التحويل' },
          { en: 'Personas & targeting', ar: 'الشرائح المستهدفة والاستهداف' },
        ],
      },
      {
        icon: 'palette',
        title: { en: 'Brand Identity', ar: 'الهوية التجارية' },
        items: [
          { en: 'Logo design', ar: 'تصميم الشعارات' },
          { en: 'Brand guidelines', ar: 'دليل الهوية' },
          { en: 'Visual identity systems', ar: 'أنظمة الهوية البصرية' },
          { en: 'Rebranding', ar: 'إعادة بناء العلامة' },
        ],
      },
      {
        icon: 'bank',
        title: { en: 'Financial & Accounting Solutions', ar: 'الحلول المالية والمحاسبية' },
        items: [
          { en: 'Bookkeeping & accounting', ar: 'مسك الدفاتر والمحاسبة' },
          { en: 'VAT & Zakat filing', ar: 'إقرارات ضريبة القيمة المضافة والزكاة' },
          { en: 'Financial reports', ar: 'التقارير المالية' },
          { en: 'Accounting software setup', ar: 'إعداد الأنظمة المحاسبية' },
        ],
      },
    ],
    url: 'https://gracelinkdigital.com',
    urlLabel: { en: 'Visit gracelinkdigital.com', ar: 'زيارة gracelinkdigital.com' },
    whatsapp: '966555630681',
    whatsappMessage: {
      en: 'Hello GraceLink Digital, I would like to talk about a project for my brand.',
      ar: 'السلام عليكم، أرغب في مناقشة مشروع لعلامتي التجارية مع غريس لينك الرقمية.',
    },
    scene: 'chevrons',
  },
  {
    id: 'delivery',
    name: { en: 'GraceLink Logistics', ar: 'غريس لينك للخدمات اللوجستية' },
    short: { en: 'Logistics', ar: 'الخدمات اللوجستية' },
    logo: 'logos/gracelink-delivery.svg',
    color: '#2B9FD9',
    accent: '#1B2A6B',
    eyebrow: { en: 'Logistics · IATA Accredited Cargo Agent', ar: 'خدمات لوجستية · وكيل شحن جوي معتمد من IATA' },
    pitch: {
      en: 'IATA-accredited air cargo, plus storage, freight and distribution with reliable end-to-end solutions — and fast courier and document delivery across Jeddah.',
      ar: 'شحن جوي معتمد من IATA، إلى جانب حلول متكاملة وموثوقة للتخزين والشحن والتوزيع — والتوصيل السريع للطرود والمستندات في جدة.',
    },
    services: [
      { icon: 'plane', label: { en: 'IATA-accredited air cargo', ar: 'شحن جوي معتمد من IATA' } },
      { icon: 'box', label: { en: 'Storage & warehousing', ar: 'التخزين والمستودعات' } },
      { icon: 'globe', label: { en: 'Sea & land freight', ar: 'الشحن البحري والبري' } },
      { icon: 'truck', label: { en: 'Distribution', ar: 'التوزيع' } },
      { icon: 'document', label: { en: 'Courier & document delivery', ar: 'توصيل الطرود والمستندات' } },
      { icon: 'airport', label: { en: 'Airport document pickup & drop-off', ar: 'استلام وتسليم المستندات من وإلى المطار' } },
    ],
    url: '{{COMPANY_URL}}',
    whatsapp: '966536652276',
    whatsappMessage: {
      en: 'Hello GraceLink Logistics, I would like to enquire about your logistics services.',
      ar: 'السلام عليكم، أرغب في الاستفسار عن خدمات غريس لينك للخدمات اللوجستية.',
    },
    scene: 'truck',
  },
  {
    id: 'repairing',
    name: { en: 'GraceLink Repair & Maintenance', ar: 'غريس لينك للإصلاح والصيانة' },
    short: { en: 'Repair & Maintenance', ar: 'الإصلاح والصيانة' },
    logo: 'logos/gracelink-repairing.svg',
    color: '#E07B24',
    accent: '#1B2A6B',
    eyebrow: { en: 'Home, Office & Facility Maintenance', ar: 'صيانة المنازل والمكاتب والمرافق' },
    pitch: {
      en: 'Reliable maintenance for every space — skilled technicians for homes, offices and facilities, booked with one message.',
      ar: 'صيانة موثوقة لكل مكان — فنيون محترفون للمنازل والمكاتب والمرافق، بطلب واحد عبر رسالة.',
    },
    services: [
      { icon: 'snowflake', label: { en: 'AC & HVAC', ar: 'التكييف والتبريد' } },
      { icon: 'bolt', label: { en: 'Electrical', ar: 'الكهرباء' } },
      { icon: 'droplet', label: { en: 'Plumbing', ar: 'السباكة' } },
      { icon: 'hammer', label: { en: 'Carpentry & painting', ar: 'النجارة والدهانات' } },
      { icon: 'sparkle', label: { en: 'Cleaning', ar: 'التنظيف' } },
      { icon: 'shield', label: { en: 'Emergency support', ar: 'الدعم الطارئ' } },
    ],
    url: '{{COMPANY_URL}}',
    whatsapp: '966536652276',
    whatsappMessage: {
      en: 'Hello GraceLink Repair & Maintenance, I need a maintenance visit.',
      ar: 'السلام عليكم، أحتاج زيارة صيانة من غريس لينك للإصلاح والصيانة.',
    },
    scene: 'roof',
  },
];

export const companyById = (id: CompanyId) => companies.find((c) => c.id === id)!;

/** Group logo (relative to /public/assets/). Any of .svg/.webp/.png works; a `-light` file is used on dark backgrounds. */
export const groupLogo = 'logos/gracelink-group.svg';
/** Emblem only (the "G" with skyline, road and globe) — used in the header */
export const groupMark = 'logos/gracelink-group-mark.svg';
