import { useMemo, useReducer } from 'react';

import {
  RESUME_BUILDER_STAGES,
  type ResumeBuilderAction,
  type ResumeBuilderDraft,
  type ResumeBuilderMetadata,
  type ResumeBuilderStageId,
  type ResumeSectionNode,
} from '@/features/resumes/components/build-resume/types';

const defaultDraft: ResumeBuilderDraft = {
  currentStep: 'select-content',
  metadata: {
    name: '',
    jobId: undefined,
  },
  selections: {
    bulletIds: [],
    workHistoryBulletIds: [],
    skillIds: [],
    projectIds: [],
  },
  sections: [],
};

const cloneSection = (section: ResumeSectionNode): ResumeSectionNode => ({
  ...section,
  bulletIds: [...section.bulletIds],
});

const cloneSections = (sections: ResumeSectionNode[]) => sections.map(cloneSection);

const reorderSections = (sections: ResumeSectionNode[], from: number, to: number) => {
  const next = cloneSections(sections);
  if (from < 0 || to < 0 || from >= next.length || to >= next.length) {
    return next;
  }
  const [moved] = next.splice(from, 1);
  if (!moved) {
    return next;
  }
  next.splice(to, 0, moved);
  return next.map((section, index) => ({ ...section, order: index }));
};

const setSectionVisibility = (sections: ResumeSectionNode[], index: number, visible: boolean) => {
  return sections.map((section, idx) => {
    if (idx !== index) {
      return cloneSection(section);
    }
    return { ...section, visible };
  });
};

const reducer = (state: ResumeBuilderDraft, action: ResumeBuilderAction): ResumeBuilderDraft => {
  switch (action.type) {
    case 'step/next': {
      const currentIndex = RESUME_BUILDER_STAGES.indexOf(state.currentStep);
      const nextIndex = Math.min(currentIndex + 1, RESUME_BUILDER_STAGES.length - 1);
      return {
        ...state,
        currentStep: RESUME_BUILDER_STAGES[nextIndex],
      };
    }
    case 'step/previous': {
      const currentIndex = RESUME_BUILDER_STAGES.indexOf(state.currentStep);
      const nextIndex = Math.max(currentIndex - 1, 0);
      return {
        ...state,
        currentStep: RESUME_BUILDER_STAGES[nextIndex],
      };
    }
    case 'step/set': {
      return {
        ...state,
        currentStep: action.payload,
      };
    }
    case 'metadata/set': {
      return {
        ...state,
        metadata: { ...action.payload },
      };
    }
    case 'metadata/update': {
      return {
        ...state,
        metadata: {
          ...state.metadata,
          ...action.payload,
        },
      };
    }
    case 'selections/set-bullets': {
      return {
        ...state,
        selections: {
          ...state.selections,
          bulletIds: [...action.payload],
        },
      };
    }
    case 'selections/set-work-history-bullets': {
      return {
        ...state,
        selections: {
          ...state.selections,
          workHistoryBulletIds: [...action.payload],
        },
      };
    }
    case 'selections/set-skills': {
      return {
        ...state,
        selections: {
          ...state.selections,
          skillIds: [...action.payload],
        },
      };
    }
    case 'selections/set-projects': {
      return {
        ...state,
        selections: {
          ...state.selections,
          projectIds: [...action.payload],
        },
      };
    }
    case 'sections/set': {
      return {
        ...state,
        sections: cloneSections(action.payload),
      };
    }
    case 'sections/reorder': {
      return {
        ...state,
        sections: reorderSections(state.sections, action.payload.from, action.payload.to),
      };
    }
    case 'sections/set-visibility': {
      return {
        ...state,
        sections: setSectionVisibility(state.sections, action.payload.index, action.payload.visible),
      };
    }
    default:
      return state;
  }
};

const toDraft = (initialDraft?: ResumeBuilderDraft): ResumeBuilderDraft => {
  if (!initialDraft) {
    return defaultDraft;
  }
  return {
    currentStep: initialDraft.currentStep,
    metadata: { ...initialDraft.metadata },
    selections: {
      bulletIds: [...(initialDraft.selections.bulletIds || [])],
      workHistoryBulletIds: [...(initialDraft.selections.workHistoryBulletIds || [])],
      skillIds: [...(initialDraft.selections.skillIds || [])],
      projectIds: [...(initialDraft.selections.projectIds || [])],
    },
    sections: cloneSections(initialDraft.sections),
  };
};

export const useResumeBuilderDraft = (initialDraft?: ResumeBuilderDraft) => {
  const [draft, dispatch] = useReducer(reducer, initialDraft, toDraft);

  const actions = useMemo(() => {
    return {
      nextStep: () => dispatch({ type: 'step/next' }),
      previousStep: () => dispatch({ type: 'step/previous' }),
      setStep: (step: ResumeBuilderStageId) => dispatch({ type: 'step/set', payload: step }),
      setMetadata: (metadata: ResumeBuilderMetadata) => dispatch({ type: 'metadata/set', payload: metadata }),
      updateMetadata: (metadata: Partial<ResumeBuilderMetadata>) =>
        dispatch({ type: 'metadata/update', payload: metadata }),
      setSelectedBulletIds: (ids: string[]) => dispatch({ type: 'selections/set-bullets', payload: ids }),
      setWorkHistoryBulletIds: (ids: string[]) =>
        dispatch({ type: 'selections/set-work-history-bullets', payload: ids }),
      setSelectedSkillIds: (ids: string[]) => dispatch({ type: 'selections/set-skills', payload: ids }),
      setSelectedProjectIds: (ids: string[]) => dispatch({ type: 'selections/set-projects', payload: ids }),
      setSections: (sections: ResumeSectionNode[]) => dispatch({ type: 'sections/set', payload: sections }),
      reorderSections: (from: number, to: number) =>
        dispatch({ type: 'sections/reorder', payload: { from, to } }),
      setSectionVisibility: (index: number, visible: boolean) =>
        dispatch({ type: 'sections/set-visibility', payload: { index, visible } }),
    };
  }, []);

  return { draft, actions };
};
