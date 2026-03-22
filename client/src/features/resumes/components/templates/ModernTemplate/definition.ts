import type { FC } from 'react';
import type { TemplateProps } from '@/features/resumes/utils/templateProps';
import { ModernHtml } from './ModernHtml';
import { ModernPdf } from '../../resume-pdf/templates/ModernTemplate/ModernPdf';

export const modernDefinition = {
  id: 'modern' as const,
  name: 'Modern',
  description: 'Bold header cards and stronger color accents',
  renderPdf: ModernPdf,
  renderHtml: ModernHtml,
  themeColor: '#2563eb',
};

export type { TemplateProps };
