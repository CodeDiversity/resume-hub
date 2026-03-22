import type { FC } from 'react';
import type { TemplateProps } from '@/features/resumes/utils/templateProps';
import { BoldHtml } from './BoldHtml';
import { BoldPdf } from '../../resume-pdf/templates/BoldTemplate/BoldPdf';

export const boldDefinition = {
  id: 'bold' as const,
  name: 'Bold',
  description: 'Vivid accent bar with clean single-column layout',
  renderPdf: BoldPdf,
  renderHtml: BoldHtml,
  themeColor: '#dc2626',
};

export type { TemplateProps };
