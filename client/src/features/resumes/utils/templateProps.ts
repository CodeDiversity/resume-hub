/**
 * Shared template types to prevent circular imports.
 * Contains TemplateProps and TemplateDefinition interfaces used across
 * templateRegistry, TemplatePreview, and other template-related components.
 */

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
import type { TemplateId } from '@/shared/src/resume-template-config';

/**
 * Props passed to template renderers (both PDF and HTML).
 */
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

/**
 * Template definition with both HTML and PDF renderers.
 * D-02: Every template requires both PDF and HTML variants -- no optional variants.
 */
export interface TemplateDefinition {
  id: TemplateId;
  name: string;
  description?: string;
  renderPdf: FC<TemplateProps>;
  renderHtml: FC<TemplateProps>; // Required per D-02 - all templates must have both PDF and HTML
  themeColor?: string;
}
