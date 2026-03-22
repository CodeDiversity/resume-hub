import type { FC } from 'react';
import type { TemplateProps, TemplateDefinition } from '@/features/resumes/utils/templateProps';
import { classicDefinition } from '@/features/resumes/components/templates/ClassicTemplate/definition';
import { modernDefinition } from '@/features/resumes/components/templates/ModernTemplate/definition';
import { minimalDefinition } from '@/features/resumes/components/templates/MinimalTemplate/definition';
import { twoColumnDefinition } from '@/features/resumes/components/templates/TwoColumnTemplate/definition';
import { executiveDefinition } from '@/features/resumes/components/templates/ExecutiveTemplate/definition';
import { boldDefinition } from '@/features/resumes/components/templates/BoldTemplate/definition';

// Re-export types from templateProps for consumers
export type { TemplateProps, TemplateDefinition } from '@/features/resumes/utils/templateProps';

/**
 * Maps template IDs to their respective React-PDF component implementations.
 */
export const templateRegistry: Record<string, FC<TemplateProps>> = {
  classic: classicDefinition.renderPdf,
  modern: modernDefinition.renderPdf,
  minimal: minimalDefinition.renderPdf,
  'two-column': twoColumnDefinition.renderPdf,
  'executive': executiveDefinition.renderPdf,
  'bold': boldDefinition.renderPdf,
};

/**
 * Full template registry with dual-target (HTML/PDF) support.
 * D-02: Every template requires both PDF and HTML variants.
 */
export const templateDefinitions: TemplateDefinition[] = [
  classicDefinition,
  modernDefinition,
  minimalDefinition,
  twoColumnDefinition,
  executiveDefinition,
  boldDefinition,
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
 * Falls back to 'classic' template if not found or if HTML rendering is unavailable.
 */
export function getHtmlTemplate(id?: string): FC<TemplateProps> {
  const definition = getTemplateDefinition(id);
  return definition?.renderHtml ?? templateRegistry.classic;
}

/**
 * Retrieves a template component by ID for PDF rendering.
 */
export function getPdfTemplate(id?: string): FC<TemplateProps> {
  return getTemplate(id);
}
