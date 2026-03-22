import type { FC } from 'react';
import type { TemplateProps } from '@/features/resumes/utils/templateProps';
import { BoldHtml } from '../../../templates/BoldTemplate/BoldHtml';
import { BoldPdf } from './BoldPdf';

export const boldDefinition = {
  id: 'bold' as const,
  name: 'Bold',
  description: 'Strong colored accent bar with high-contrast typography',
  renderPdf: BoldPdf,
  renderHtml: BoldHtml,
  themeColor: '#dc2626',
};

export type { TemplateProps };
