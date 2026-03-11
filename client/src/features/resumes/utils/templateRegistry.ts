import { FC } from 'react';
import type { Bullet } from '@/services/bullets';
import type { Job } from '@/services/jobs';
import type { Project } from '@/services/projects';
import type { Skill } from '@/services/skills';
import type { Education } from '@/services/education';
import type { Training } from '@/services/training';
import type { WorkHistoryRenderItem, RenderSectionInput } from '@/features/resumes/utils/resumeRenderModel';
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
}

export type TemplateId = 'classic' | 'modern' | 'minimal';

/**
 * Maps template IDs to their respective React-PDF component implementations.
 */
export const templateRegistry: Record<TemplateId, FC<TemplateProps>> = {
  classic: ClassicTemplate,
  modern: ModernTemplate,
  minimal: MinimalTemplate,
};

/**
 * Retrieves a template component by ID, falling back to 'classic' if not found.
 */
export function getTemplate(id?: string): FC<TemplateProps> {
  const templateId = (id as TemplateId) || 'classic';
  return templateRegistry[templateId] || templateRegistry.classic;
}
