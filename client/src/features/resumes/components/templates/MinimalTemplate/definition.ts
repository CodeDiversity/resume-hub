import { MinimalHtml } from '@/features/resumes/components/templates/MinimalTemplate/MinimalHtml';
import { MinimalPdf } from '@/features/resumes/components/resume-pdf/templates/MinimalTemplate/MinimalPdf';

export const minimalDefinition = {
  id: 'minimal' as const,
  name: 'Minimal',
  description: 'Quiet typography with airy spacing',
  renderPdf: MinimalPdf,
  renderHtml: MinimalHtml,
  themeColor: '#9a3412',
};

export type { TemplateProps } from '@/features/resumes/utils/templateProps';
