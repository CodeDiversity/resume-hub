import { ModernHtml } from '@/features/resumes/components/templates/ModernTemplate/ModernHtml';
import { ModernPdf } from '@/features/resumes/components/resume-pdf/templates/ModernTemplate/ModernPdf';

export const modernDefinition = {
  id: 'modern' as const,
  name: 'Modern',
  description: 'Bold header cards and stronger color accents',
  renderPdf: ModernPdf,
  renderHtml: ModernHtml,
  themeColor: '#2563eb',
};

export type { TemplateProps } from '@/features/resumes/utils/templateProps';
