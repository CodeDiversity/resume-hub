import type { FC } from 'react';
import type { TemplateProps, TemplateDefinition } from './templateProps';
import ClassicTemplate from '@/features/resumes/components/resume-pdf/templates/ClassicTemplate';
import ModernTemplate from '@/features/resumes/components/resume-pdf/templates/ModernTemplate';
import MinimalTemplate from '@/features/resumes/components/resume-pdf/templates/MinimalTemplate';
import ClassicHtml from '@/features/resumes/components/templates/ClassicHtml';
import ModernHtml from '@/features/resumes/components/templates/ModernHtml';
import MinimalHtml from '@/features/resumes/components/templates/MinimalHtml';
import TwoColumnTemplate from '@/features/resumes/components/resume-pdf/templates/TwoColumnTemplate';
import TwoColumnHtml from '@/features/resumes/components/templates/TwoColumnHtml';
import ExecutiveTemplate from '@/features/resumes/components/resume-pdf/templates/ExecutiveTemplate';
import ExecutiveHtml from '@/features/resumes/components/templates/ExecutiveHtml';
import BoldTemplate from '@/features/resumes/components/resume-pdf/templates/BoldTemplate';
import BoldHtml from '@/features/resumes/components/templates/BoldHtml';

// Re-export types from templateProps for consumers
export type { TemplateProps, TemplateDefinition } from './templateProps';

/**
 * Maps template IDs to their respective React-PDF component implementations.
 */
export const templateRegistry: Record<string, FC<TemplateProps>> = {
  classic: ClassicTemplate,
  modern: ModernTemplate,
  minimal: MinimalTemplate,
  'two-column': TwoColumnTemplate,
  'executive': ExecutiveTemplate,
  'bold': BoldTemplate,
};

/**
 * Full template registry with dual-target (HTML/PDF) support.
 * D-02: Every template requires both PDF and HTML variants.
 */
export const templateDefinitions: TemplateDefinition[] = [
  {
    id: 'classic',
    name: 'Classic',
    renderPdf: ClassicTemplate,
    renderHtml: ClassicHtml,
    themeColor: '#334155',
  },
  {
    id: 'modern',
    name: 'Modern',
    renderPdf: ModernTemplate,
    renderHtml: ModernHtml,
    themeColor: '#2563eb',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    renderPdf: MinimalTemplate,
    renderHtml: MinimalHtml,
    themeColor: '#9a3412',
  },
  {
    id: 'two-column',
    name: 'Two-Column',
    renderPdf: TwoColumnTemplate,
    renderHtml: TwoColumnHtml,
    themeColor: '#7c3aed',
  },
  {
    id: 'executive',
    name: 'Executive',
    renderPdf: ExecutiveTemplate,
    renderHtml: ExecutiveHtml,
    themeColor: '#1e3a5f',
  },
  {
    id: 'bold',
    name: 'Bold',
    renderPdf: BoldTemplate,
    renderHtml: BoldHtml,
    themeColor: '#dc2626',
  },
];

/**
 * Retrieves a template definition by ID.
 */
export function getTemplateDefinition(id?: string): TemplateDefinition | undefined {
  const templateId = id || 'classic';
  return templateDefinitions.find((t) => t.id === templateId);
}

/**
 * Retrieves a template component by ID for PDF rendering, falling back to 'classic' if not found.
 */
export function getTemplate(id?: string): FC<TemplateProps> {
  const templateId = id || 'classic';
  return templateRegistry[templateId] || templateRegistry.classic;
}

/**
 * Retrieves a template component by ID for HTML rendering.
 * Returns undefined if HTML rendering is not available for the template.
 */
export function getHtmlTemplate(id?: string): FC<TemplateProps> | undefined {
  const definition = getTemplateDefinition(id);
  return definition?.renderHtml;
}

/**
 * Retrieves a template component by ID for PDF rendering.
 */
export function getPdfTemplate(id?: string): FC<TemplateProps> {
  return getTemplate(id);
}
