import type { Bullet } from '@/services/bullets';
import type { WorkHistory } from '@/services/workHistory';
import type { Skill } from '@/services/skills';
import type { Project } from '@/services/projects';
import type { BulletOverrideMap } from '@/features/resumes/components/build-resume/types';

export const WORK_HISTORY_TITLE = 'Work History';

export interface RenderSectionInput {
  title: string;
  bulletIds: string[];
  visible?: boolean;
  type?: string;
}

export type WorkHistoryRenderItem = Omit<WorkHistory, 'bullets'> & {
  bullets: Array<{ id: string; text: string; strength: number }>;
};

export interface ResumeRenderModel {
  visibleSections: RenderSectionInput[];
  sectionBullets: Map<string, Bullet[]>;
  workHistory: WorkHistoryRenderItem[];
  skills: Skill[];
  projects: Project[];
}

interface BuildResumeRenderModelArgs {
  sections: RenderSectionInput[];
  bullets: Bullet[];
  workHistory?: WorkHistory[];
  skills?: Skill[];
  projects?: Project[];
  bulletOverrides?: BulletOverrideMap;
}

const isWorkHistorySection = (section: RenderSectionInput) => {
  if (section.type === 'work-history') {
    return true;
  }

  return section.title.trim().toLowerCase() === WORK_HISTORY_TITLE.toLowerCase();
};

const isSkillsSection = (section: RenderSectionInput) => {
  return section.type === 'skills' || section.title.trim().toLowerCase() === 'skills';
};

const isProjectsSection = (section: RenderSectionInput) => {
  return section.type === 'projects' || section.title.trim().toLowerCase() === 'projects';
};

const normalizeWorkHistoryTitle = (section: RenderSectionInput): RenderSectionInput => {
  if (!isWorkHistorySection(section)) {
    return section;
  }

  return {
    ...section,
    title: WORK_HISTORY_TITLE,
  };
};

/**
 * Applies draft overrides to a bullet if an override exists.
 * Preserves the original bullet ID for selection semantics while replacing text.
 */
const applyBulletOverride = (
  bullet: Bullet,
  overrides?: BulletOverrideMap
): Bullet => {
  if (!overrides || !overrides[bullet.id]) {
    return bullet;
  }

  const override = overrides[bullet.id];
  return {
    ...bullet,
    text: override.rewrittenText,
  };
};

export function buildResumeRenderModel({
  sections,
  bullets,
  workHistory = [],
  skills = [],
  projects = [],
  bulletOverrides = {},
}: BuildResumeRenderModelArgs): ResumeRenderModel {
  const bulletMap = new Map(bullets.map((bullet) => [bullet.id, bullet]));
  const visibleSections = sections
    .filter((section) => section.visible !== false)
    .map((section) => normalizeWorkHistoryTitle(section));

  const sectionBullets = new Map<string, Bullet[]>();
  for (const section of visibleSections) {
    const selectedBullets = Array.from(new Set(section.bulletIds))
      .map((id) => bulletMap.get(id))
      .filter((bullet): bullet is Bullet => Boolean(bullet))
      .map((bullet) => applyBulletOverride(bullet, bulletOverrides));
    sectionBullets.set(section.title, selectedBullets);
  }

  const workHistorySection = visibleSections.find((section) => isWorkHistorySection(section));
  const selectedWorkHistoryBulletIds = new Set(workHistorySection?.bulletIds ?? []);

  const filteredWorkHistory = workHistory
    .map((job) => {
      const filteredBullets = (job.bullets ?? [])
        .filter((bullet) => selectedWorkHistoryBulletIds.has(bullet.id))
        .map((bullet) => applyBulletOverride(bullet, bulletOverrides));
      return {
        ...job,
        bullets: filteredBullets,
      } satisfies WorkHistoryRenderItem;
    })
    .filter((job) => job.bullets.length > 0);

  const skillsSection = visibleSections.find((section) => isSkillsSection(section));
  const selectedSkillIds = new Set(skillsSection?.bulletIds ?? []);
  const filteredSkills = skills.filter((skill) => selectedSkillIds.has(skill.id));

  const projectsSection = visibleSections.find((section) => isProjectsSection(section));
  const selectedProjectIds = new Set(projectsSection?.bulletIds ?? []);
  const filteredProjects = projects.filter((project) => selectedProjectIds.has(project.id));

  return {
    visibleSections,
    sectionBullets,
    workHistory: workHistorySection ? filteredWorkHistory : [],
    skills: filteredSkills,
    projects: filteredProjects,
  };
}
