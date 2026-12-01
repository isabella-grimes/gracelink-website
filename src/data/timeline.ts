import type { IconName } from './icons';
import type { L } from './site';

/**
 * Group timeline — Year 1 → Year 15.
 * Replace {{MILESTONE_YEAR}} with the calendar year (e.g. "2011") and
 * {{MILESTONE_TEXT}} with a sentence about the milestone.
 */
export interface Milestone {
  id: string;
  /** Position in the group's story (Year 1 … Year 15). Leave null if unknown. */
  stage: number | null;
  year: string;
  title: L;
  text: L;
  icon: IconName;
}

export const milestones: Milestone[] = [
  {
    id: 'founded',
    stage: 1,
    year: '{{MILESTONE_YEAR}}',
    title: { en: 'GraceLink Travel & Tourism founded in Jeddah', ar: 'تأسيس غريس لينك للسفر والسياحة في جدة' },
    text: { en: '{{MILESTONE_TEXT}}', ar: '{{MILESTONE_TEXT}}' },
    icon: 'building',
  },
  {
    id: 'iata',
    stage: null,
    year: '{{MILESTONE_YEAR}}',
    title: { en: 'IATA accreditation', ar: 'الحصول على اعتماد IATA' },
    text: { en: '{{MILESTONE_TEXT}}', ar: '{{MILESTONE_TEXT}}' },
    icon: 'award',
  },
  {
    id: 'digital',
    stage: null,
    year: '{{MILESTONE_YEAR}}',
    title: { en: 'Launch of GraceLink Digital', ar: 'إطلاق غريس لينك الرقمية' },
    text: { en: '{{MILESTONE_TEXT}}', ar: '{{MILESTONE_TEXT}}' },
    icon: 'monitor',
  },
  {
    id: 'delivery',
    stage: null,
    year: '{{MILESTONE_YEAR}}',
    title: { en: 'Launch of GraceLink Delivery', ar: 'إطلاق غريس لينك للتوصيل' },
    text: { en: '{{MILESTONE_TEXT}}', ar: '{{MILESTONE_TEXT}}' },
    icon: 'truck',
  },
  {
    id: 'repairing',
    stage: null,
    year: '{{MILESTONE_YEAR}}',
    title: { en: 'Launch of GraceLink Repairing', ar: 'إطلاق غريس لينك للصيانة' },
    text: { en: '{{MILESTONE_TEXT}}', ar: '{{MILESTONE_TEXT}}' },
    icon: 'tools',
  },
  {
    id: 'labayak',
    stage: null,
    year: '{{MILESTONE_YEAR}}',
    title: { en: 'Launch of Labayak Umrah Services', ar: 'إطلاق لبّيك لخدمات العمرة' },
    text: { en: '{{MILESTONE_TEXT}}', ar: '{{MILESTONE_TEXT}}' },
    icon: 'kaaba',
  },
  {
    id: 'today',
    stage: 15,
    year: '{{MILESTONE_YEAR}}',
    title: { en: 'Five companies, one trusted name', ar: 'خمس شركات، واسم واحد موثوق' },
    text: { en: '{{MILESTONE_TEXT}}', ar: '{{MILESTONE_TEXT}}' },
    icon: 'sparkle',
  },
];
