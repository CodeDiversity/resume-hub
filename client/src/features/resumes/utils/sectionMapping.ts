import type { CreateResumeDto, UpdateResumeDto } from '@/services/resumes';
import type { ResumeBuilderDraft, ResumeSectionNode } from '@/features/resumes/components/build-resume/types';

const dedupeIds = (ids: string[]) => Array.from(new Set(ids));

const normalizeSection = (section: ResumeSectionNode) => ({
  title: section.title,
  bulletIds: dedupeIds(section.bulletIds),
  visible: section.visible,
  type: section.type,
});

export const mapDraftSectionsToResumeSections = (sections: ResumeSectionNode[]) => {
  return sections
    .map((section, index) => ({ section, index }))
    .slice()
    .sort((a, b) => {
      if (a.section.order !== b.section.order) {
        return a.section.order - b.section.order;
      }
      return a.index - b.index;
    })
    .map(({ section }) => normalizeSection(section));
};

export const mapDraftToResumePayload = (
  draft: ResumeBuilderDraft,
  mode: 'create' | 'update',
): CreateResumeDto | UpdateResumeDto => {
  const sections = mapDraftSectionsToResumeSections(draft.sections);
  const selectedBullets = dedupeIds([
    ...draft.selections.bulletIds,
    ...draft.selections.workHistoryBulletIds,
    ...draft.selections.skillIds,
    ...draft.selections.projectIds,
  ]);

  // Include styling in the payload
  const { templateId, themeColor, fontFamily } = draft.styling;

  if (mode === 'create') {
    return {
      name: draft.metadata.name,
      jobId: draft.metadata.jobId ?? undefined,
      selectedBullets,
      sections,
      templateId,
      themeColor,
      fontFamily,
      ...draft.header,
    } satisfies CreateResumeDto;
  }

  return {
    name: draft.metadata.name,
    jobId: draft.metadata.jobId,
    selectedBullets,
    sections,
    isPublic: false,
    templateId,
    themeColor,
    fontFamily,
    ...draft.header,
  } satisfies UpdateResumeDto;
};
