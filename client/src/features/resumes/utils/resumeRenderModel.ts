import type { Bullet } from '../../../services/bullets';
import type { WorkHistory } from '../../../services/workHistory';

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
}

interface BuildResumeRenderModelArgs {
  sections: RenderSectionInput[];
  bullets: Bullet[];
  workHistory?: WorkHistory[];
}

const isWorkHistorySection = (section: RenderSectionInput) => {
  if (section.type === 'work-history') {
    return true;
  }

  return section.title.trim().toLowerCase() === WORK_HISTORY_TITLE.toLowerCase();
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

export function buildResumeRenderModel({
  sections,
  bullets,
  workHistory = [],
}: BuildResumeRenderModelArgs): ResumeRenderModel {
  const bulletMap = new Map(bullets.map((bullet) => [bullet.id, bullet]));
  const visibleSections = sections
    .filter((section) => section.visible !== false)
    .map((section) => normalizeWorkHistoryTitle(section));

  const sectionBullets = new Map<string, Bullet[]>();
  for (const section of visibleSections) {
    const selectedBullets = Array.from(new Set(section.bulletIds))
      .map((id) => bulletMap.get(id))
      .filter((bullet): bullet is Bullet => Boolean(bullet));
    sectionBullets.set(section.title, selectedBullets);
  }

  const workHistorySection = visibleSections.find((section) => isWorkHistorySection(section));
  const selectedWorkHistoryBulletIds = new Set(workHistorySection?.bulletIds ?? []);

  const filteredWorkHistory = workHistory
    .map((job) => {
      const filteredBullets = (job.bullets ?? []).filter((bullet) => selectedWorkHistoryBulletIds.has(bullet.id));
      return {
        ...job,
        bullets: filteredBullets,
      } satisfies WorkHistoryRenderItem;
    })
    .filter((job) => job.bullets.length > 0);

  return {
    visibleSections,
    sectionBullets,
    workHistory: workHistorySection ? filteredWorkHistory : [],
  };
}
