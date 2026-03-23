import { ExecutiveHtml } from '@/features/resumes/components/templates/ExecutiveTemplate/ExecutiveHtml';
import { ExecutivePdf } from '@/features/resumes/components/resume-pdf/templates/ExecutiveTemplate/ExecutivePdf';

export const executiveDefinition = {
  id: 'executive' as const,
  name: 'Executive',
  description: 'Traditional formal layout with professional styling',
  renderPdf: ExecutivePdf,
  renderHtml: ExecutiveHtml,
  themeColor: '#1e3a5f',
};

export type { TemplateProps } from '@/features/resumes/utils/templateProps';
