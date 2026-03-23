import { TwoColumnHtml } from '@/features/resumes/components/templates/TwoColumnTemplate/TwoColumnHtml';
import { TwoColumnPdf } from '@/features/resumes/components/resume-pdf/templates/TwoColumnTemplate/TwoColumnPdf';

export const twoColumnDefinition = {
  id: 'two-column' as const,
  name: 'Two-Column',
  description: 'Left sidebar with contact and skills, right column with experience',
  renderPdf: TwoColumnPdf,
  renderHtml: TwoColumnHtml,
  themeColor: '#7c3aed',
};

export type { TemplateProps } from '@/features/resumes/utils/templateProps';
