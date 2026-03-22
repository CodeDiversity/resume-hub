import type { FC } from 'react';
import type { TemplateProps } from '@/features/resumes/utils/templateProps';
import { ClassicHtml } from './ClassicHtml';
import { ClassicPdf } from '../../resume-pdf/templates/ClassicTemplate/ClassicPdf';

export const classicDefinition = {
  id: 'classic' as const,
  name: 'Classic',
  description: 'Balanced hierarchy with polished dividers',
  renderPdf: ClassicPdf,
  renderHtml: ClassicHtml,
  themeColor: '#334155',
};

export type { TemplateProps };
