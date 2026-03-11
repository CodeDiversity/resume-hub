import { FC } from 'react';
import type { Bullet } from '@/services/bullets';
import type { Job } from '@/services/jobs';
import type { Project } from '@/services/projects';
import type { Skill } from '@/services/skills';
import type { Education } from '@/services/education';
import type { Training } from '@/services/training';
import type { WorkHistoryRenderItem, RenderSectionInput } from '@/features/resumes/utils/resumeRenderModel';
import type { StylingTokens } from '@/features/resumes/utils/stylingTokens';
import ClassicTemplate from '@/features/resumes/components/resume-pdf/templates/ClassicTemplate';
import ModernTemplate from '@/features/resumes/components/resume-pdf/templates/ModernTemplate';
import MinimalTemplate from '@/features/resumes/components/resume-pdf/templates/MinimalTemplate';

export interface TemplateProps {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  job?: Job;
  visibleSections: RenderSectionInput[];
  sectionBullets: Map<string, Bullet[]>;
  workHistory: WorkHistoryRenderItem[];
  skills: Skill[];
  projects: Project[];
  education?: Education[];
  training?: Training[];
  themeColor?: string;
  fontFamily?: string;
  stylingTokens?: StylingTokens;
}

export type TemplateId = 'classic' | 'modern' | 'minimal';

/**
 * Template definition with both HTML and PDF renderers.
 */
export interface TemplateDefinition {
  id: TemplateId;
  name: string;
  renderPdf: FC<TemplateProps>;
  renderHtml?: FC<TemplateProps>;
}

/**
 * Maps template IDs to their respective React-PDF component implementations.
 */
export const templateRegistry: Record<TemplateId, FC<TemplateProps>> = {
  classic: ClassicTemplate,
  modern: ModernTemplate,
  minimal: MinimalTemplate,
};

/**
 * Full template registry with dual-target (HTML/PDF) support.
 */
export const templateDefinitions: TemplateDefinition[] = [
  {
    id: 'classic',
    name: 'Classic',
    renderPdf: ClassicTemplate,
  },
  {
    id: 'modern',
    name: 'Modern',
    renderPdf: ModernTemplate,
  },
  {
    id: 'minimal',
    name: 'Minimal',
    renderPdf: MinimalTemplate,
  },
];

/**
 * Retrieves a template definition by ID.
 */
export function getTemplateDefinition(id?: string): TemplateDefinition | undefined {
  const templateId = (id as TemplateId) || 'classic';
  return templateDefinitions.find((t) => t.id === templateId);
}

/**
 * Retrieves a template component by ID for PDF rendering, falling back to 'classic' if not found.
 */
export function getTemplate(id?: string): FC<TemplateProps> {
  const templateId = (id as TemplateId) || 'classic';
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
