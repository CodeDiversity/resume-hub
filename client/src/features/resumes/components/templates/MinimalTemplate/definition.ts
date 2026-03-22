import type { FC } from 'react';
import type { TemplateProps } from '@/features/resumes/utils/templateProps';
import { MinimalHtml } from './MinimalHtml';
import { MinimalPdf } from '../../resume-pdf/templates/MinimalTemplate/MinimalPdf';

export const minimalDefinition = {
  id: 'minimal' as const,
  name: 'Minimal',
  description: 'Quiet typography with airy spacing',
  renderPdf: MinimalPdf,
  renderHtml: MinimalHtml,
  themeColor: '#9a3412',
};

export type { TemplateProps };
