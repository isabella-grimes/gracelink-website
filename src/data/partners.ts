import type { L } from './site';

/**
 * Government services, banks and payment providers whose services GraceLink
 * handles for customers. These are shown as "services we handle for you" —
 * NOT as official partnerships. Logo files live in /public/assets/.
 */
export interface Partner {
  id: string;
  name: L;
  /** Path relative to /public/assets/ */
  logo: string;
  group: 'government' | 'bank' | 'payment';
}

export const partners: Partner[] = [
  { id: 'absher', name: { en: 'Absher', ar: 'أبشر' }, logo: 'partners/absher.svg', group: 'government' },
  { id: 'muqeem', name: { en: 'Muqeem', ar: 'مقيم' }, logo: 'partners/muqeem.svg', group: 'government' },
  { id: 'qiwa', name: { en: 'Qiwa', ar: 'قوى' }, logo: 'partners/qiwa.svg', group: 'government' },
  { id: 'mudad', name: { en: 'Mudad', ar: 'مدد' }, logo: 'partners/mudad.svg', group: 'government' },
  { id: 'jawazat', name: { en: 'Jawazat (General Directorate of Passports)', ar: 'الجوازات' }, logo: 'partners/jawazat.svg', group: 'government' },
  { id: 'spl-saudi-post', name: { en: 'SPL Saudi Post — National Address', ar: 'سبل البريد السعودي — العنوان الوطني' }, logo: 'partners/spl-saudi-post.svg', group: 'government' },
  { id: 'sadad', name: { en: 'SADAD Payments', ar: 'سداد' }, logo: 'partners/sadad.svg', group: 'government' },
  { id: 'amanat-jeddah', name: { en: 'Amanat Jeddah', ar: 'أمانة جدة' }, logo: 'partners/amanat-jeddah.svg', group: 'government' },
  { id: 'saudi-electricity', name: { en: 'Saudi Electricity', ar: 'الشركة السعودية للكهرباء' }, logo: 'partners/saudi-electricity.svg', group: 'government' },
  { id: 'ministry-of-transport', name: { en: 'Ministry of Transport', ar: 'وزارة النقل' }, logo: 'partners/ministry-of-transport.svg', group: 'government' },
  { id: 'public-security', name: { en: 'Public Security', ar: 'الأمن العام' }, logo: 'partners/public-security.svg', group: 'government' },
  { id: 'visa-portal', name: { en: 'Saudi Visa Portal', ar: 'منصة التأشيرات' }, logo: 'partners/visa-portal.svg', group: 'government' },

  { id: 'snb', name: { en: 'Saudi National Bank (SNB)', ar: 'البنك الأهلي السعودي' }, logo: 'partners/snb.svg', group: 'bank' },
  { id: 'sab', name: { en: 'SAB', ar: 'البنك السعودي الأول' }, logo: 'partners/sab.svg', group: 'bank' },
  { id: 'alrajhi', name: { en: 'Al Rajhi Bank', ar: 'مصرف الراجحي' }, logo: 'partners/alrajhi.svg', group: 'bank' },
  { id: 'riyad-bank', name: { en: 'Riyad Bank', ar: 'بنك الرياض' }, logo: 'partners/riyad-bank.svg', group: 'bank' },

  { id: 'tabby', name: { en: 'Tabby', ar: 'تابي' }, logo: 'payments/tabby.svg', group: 'payment' },
  { id: 'tamara', name: { en: 'Tamara', ar: 'تمارا' }, logo: 'payments/tamara.svg', group: 'payment' },
];

export const partnerById = (id: string) => partners.find((p) => p.id === id);
