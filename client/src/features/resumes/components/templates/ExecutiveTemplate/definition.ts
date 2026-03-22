import type { FC } from 'react';
import type { TemplateProps } from '@/features/resumes/utils/templateProps';
import { ExecutiveHtml } from './ExecutiveHtml';
import { ExecutivePdf } from '../../resume-pdf/templates/ExecutiveTemplate/ExecutivePdf';

export const executiveDefinition = {
  id: 'executive' as const,
  name: 'Executive',
  description: 'Traditional formal layout with professional styling',
  renderPdf: ExecutivePdf,
  renderHtml: ExecutiveHtml,
  themeColor: '#1e3a5f',
};

export type { TemplateProps };
