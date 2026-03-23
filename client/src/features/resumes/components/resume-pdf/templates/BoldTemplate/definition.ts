import { BoldHtml } from '@/features/resumes/components/templates/BoldTemplate/BoldHtml';
import { BoldPdf } from '@/features/resumes/components/resume-pdf/templates/BoldTemplate/BoldPdf';

export const boldDefinition = {
  id: 'bold' as const,
  name: 'Bold',
  description: 'Strong colored accent bar with high-contrast typography',
  renderPdf: BoldPdf,
  renderHtml: BoldHtml,
  themeColor: '#dc2626',
};

export type { TemplateProps } from '@/features/resumes/utils/templateProps';
