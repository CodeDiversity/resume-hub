import type { FC } from 'react';
import type { TemplateProps } from '@/features/resumes/utils/templateProps';
import { TwoColumnHtml } from './TwoColumnHtml';
import { TwoColumnPdf } from '../../resume-pdf/templates/TwoColumnTemplate/TwoColumnPdf';

export const twoColumnDefinition = {
  id: 'two-column' as const,
  name: 'Two-Column',
  description: 'Left sidebar with contact and skills, right column with experience',
  renderPdf: TwoColumnPdf,
  renderHtml: TwoColumnHtml,
  themeColor: '#7c3aed',
};

export type { TemplateProps };
