import { FC } from 'react';
import type { Bullet } from '@/services/bullets';
import type { Job } from '@/services/jobs';
import type { Project } from '@/services/projects';
import type { Skill } from '@/services/skills';
import type { Education } from '@/services/education';
import type { Training } from '@/services/training';
import type { WorkHistory } from '@/services/workHistory';

export interface TemplateProps {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  job?: Job;
  bullets: Bullet[];
  sections: Array<{ title: string; bulletIds: string[]; visible?: boolean }>;
  projects?: Project[];
  skills?: Skill[];
  education?: Education[];
  training?: Training[];
  workHistory?: WorkHistory[];
  themeColor?: string;
}

export type TemplateId = 'classic' | 'modern' | 'minimal';

/**
 * Placeholder for template components until they are implemented.
 */
const Placeholder: FC<TemplateProps> = () => null;

/**
 * Maps template IDs to their respective React-PDF component implementations.
 */
export const templateRegistry: Record<TemplateId, FC<TemplateProps>> = {
  classic: Placeholder,
  modern: Placeholder,
  minimal: Placeholder,
};

/**
 * Retrieves a template component by ID, falling back to 'classic' if not found.
 */
export function getTemplate(id?: string): FC<TemplateProps> {
  const templateId = (id as TemplateId) || 'classic';
  return templateRegistry[templateId] || templateRegistry.classic;
}
