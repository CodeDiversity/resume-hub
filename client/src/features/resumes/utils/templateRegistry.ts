import type { FC } from 'react';
import type { Bullet } from '@/services/bullets';
import type { Job } from '@/services/jobs';
import type { Project } from '@/services/projects';
import type { Skill } from '@/services/skills';
import type { Education } from '@/services/education';
import type { Training } from '@/services/training';
import type { WorkHistoryRenderItem, RenderSectionInput } from '@/features/resumes/utils/resumeRenderModel';
import type { StylingTokens } from '@/features/resumes/utils/stylingTokens';
import type { ResumeBuilderHeader } from '@/features/resumes/components/build-resume/types';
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

export interface TemplateProps {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  header?: ResumeBuilderHeader;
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

export type TemplateId = 'classic' | 'modern' | 'minimal' | 'two-column' | 'executive' | 'bold';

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
  'two-column': TwoColumnTemplate,
  'executive': ExecutiveTemplate,
  'bold': BoldTemplate,
};

/**
 * Full template registry with dual-target (HTML/PDF) support.
 */
export const templateDefinitions: TemplateDefinition[] = [
  {
    id: 'classic',
    name: 'Classic',
    renderPdf: ClassicTemplate,
    renderHtml: ClassicHtml,
  },
  {
    id: 'modern',
    name: 'Modern',
    renderPdf: ModernTemplate,
    renderHtml: ModernHtml,
  },
  {
    id: 'minimal',
    name: 'Minimal',
    renderPdf: MinimalTemplate,
    renderHtml: MinimalHtml,
  },
  {
    id: 'two-column',
    name: 'Two-Column',
    renderPdf: TwoColumnTemplate,
    renderHtml: TwoColumnHtml,
  },
  {
    id: 'executive',
    name: 'Executive',
    renderPdf: ExecutiveTemplate,
    renderHtml: ExecutiveHtml,
  },
  {
    id: 'bold',
    name: 'Bold',
    renderPdf: BoldTemplate,
    renderHtml: BoldHtml,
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

/**
 * HTML Registry for quick access to HTML template components.
 */
export const htmlTemplateRegistry: Record<TemplateId, FC<TemplateProps>> = {
  classic: ClassicHtml,
  modern: ModernHtml,
  minimal: MinimalHtml,
  'two-column': TwoColumnHtml,
  'executive': ExecutiveHtml,
  'bold': BoldHtml,
};

/**
 * Retrieves an HTML template component by ID, falling back to 'classic' if not found.
 */
export function getHtmlTemplateComponent(id?: string): FC<TemplateProps> {
  const templateId = (id as TemplateId) || 'classic';
  return htmlTemplateRegistry[templateId] || htmlTemplateRegistry.classic;
}
