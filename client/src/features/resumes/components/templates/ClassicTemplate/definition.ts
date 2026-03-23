import { ClassicHtml } from '@/features/resumes/components/templates/ClassicTemplate/ClassicHtml';
import { ClassicPdf } from '@/features/resumes/components/resume-pdf/templates/ClassicTemplate/ClassicPdf';

export const classicDefinition = {
  id: 'classic' as const,
  name: 'Classic',
  description: 'Balanced hierarchy with polished dividers',
  renderPdf: ClassicPdf,
  renderHtml: ClassicHtml,
  themeColor: '#334155',
};

export type { TemplateProps } from '@/features/resumes/utils/templateProps';
