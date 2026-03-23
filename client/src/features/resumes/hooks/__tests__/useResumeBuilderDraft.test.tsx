import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import React from 'react';

import { useResumeBuilderDraft } from '@/features/resumes/hooks/useResumeBuilderDraft';
import builderReducer from '@/features/resumes/redux/builderSlice';
import {
  createEmptyCoverLetterDraft,
  type ResumeBuilderDraft,
} from '@/features/resumes/components/build-resume/types';

// Define default config values locally for tests
const DEFAULT_TEMPLATE_CONFIG = {
  templateId: 'classic' as const,
  themeColor: '#333333',
  fontFamily: 'Roboto' as const,
};

const createStore = () => configureStore({
  reducer: {
    builder: builderReducer,
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => {
  const store = createStore();
  return <Provider store={store}>{children}</Provider>;
};

describe('useResumeBuilderDraft', () => {
  const defaultStyling = {
    templateId: DEFAULT_TEMPLATE_CONFIG.templateId,
    themeColor: DEFAULT_TEMPLATE_CONFIG.themeColor,
    fontFamily: DEFAULT_TEMPLATE_CONFIG.fontFamily,
  };

  it('keeps work history selections independent from global bullets', () => {
    const initialDraft: ResumeBuilderDraft = {
      currentStep: 'personal-info',
      metadata: { name: 'Draft', jobId: 'job-1' },
      header: {},
      selections: { bulletIds: ['b-1', 'b-2'], workHistoryBulletIds: ['wh-1'], skillIds: [], projectIds: [] },
      sections: [],
      styling: defaultStyling,
      coverLetter: createEmptyCoverLetterDraft(),
      bulletOverrides: {},
    };

    const { result } = renderHook(() => useResumeBuilderDraft(initialDraft), { wrapper });

    act(() => {
      result.current.actions.setWorkHistoryBulletIds(['wh-2']);
    });

    expect(result.current.draft.selections.bulletIds).toEqual(['b-1', 'b-2']);
    expect(result.current.draft.selections.workHistoryBulletIds).toEqual(['wh-2']);
  });

  it('keeps global bullet selections independent from work history bullets', () => {
    const initialDraft: ResumeBuilderDraft = {
      currentStep: 'personal-info',
      metadata: { name: 'Draft', jobId: 'job-1' },
      header: {},
      selections: { bulletIds: ['b-1'], workHistoryBulletIds: ['wh-1', 'wh-2'], skillIds: [], projectIds: [] },
      sections: [],
      styling: defaultStyling,
      coverLetter: createEmptyCoverLetterDraft(),
      bulletOverrides: {},
    };

    const { result } = renderHook(() => useResumeBuilderDraft(initialDraft), { wrapper });

    act(() => {
      result.current.actions.setSelectedBulletIds(['b-2', 'b-3']);
    });

    expect(result.current.draft.selections.workHistoryBulletIds).toEqual(['wh-1', 'wh-2']);
    expect(result.current.draft.selections.bulletIds).toEqual(['b-2', 'b-3']);
  });

  it('updates section visibility and order without mutating inputs', () => {
    const initialSections = [
      { title: 'Work History', bulletIds: ['wh-1'], visible: true, order: 0, type: 'work-history' },
      { title: 'Experience', bulletIds: ['b-1'], visible: true, order: 1, type: 'experience' },
      { title: 'Skills', bulletIds: ['b-2'], visible: true, order: 2, type: 'skills' },
    ];

    const initialDraft: ResumeBuilderDraft = {
      currentStep: 'education',
      metadata: { name: 'Draft', jobId: 'job-2' },
      header: {},
      selections: { bulletIds: [], workHistoryBulletIds: [], skillIds: [], projectIds: [] },
      sections: initialSections,
      styling: defaultStyling,
      coverLetter: createEmptyCoverLetterDraft(),
      bulletOverrides: {},
    };

    const { result } = renderHook(() => useResumeBuilderDraft(initialDraft), { wrapper });

    act(() => {
      result.current.actions.setSectionVisibility(1, false);
      result.current.actions.reorderSections(2, 0);
    });

    // Check input was not mutated
    expect(initialSections).toEqual([
      { title: 'Work History', bulletIds: ['wh-1'], visible: true, order: 0, type: 'work-history' },
      { title: 'Experience', bulletIds: ['b-1'], visible: true, order: 1, type: 'experience' },
      { title: 'Skills', bulletIds: ['b-2'], visible: true, order: 2, type: 'skills' },
    ]);

    expect(result.current.draft.sections.map((section) => section.title)).toEqual([
      'Skills',
      'Work History',
      'Experience',
    ]);
    expect(result.current.draft.sections[2]?.visible).toBe(false);
  });

  it('updates skill and project selections independently', () => {
    const { result } = renderHook(() => useResumeBuilderDraft(), { wrapper });

    act(() => {
      result.current.actions.setSelectedSkillIds(['s-1', 's-2']);
      result.current.actions.setSelectedProjectIds(['p-1']);
    });

    expect(result.current.draft.selections.skillIds).toEqual(['s-1', 's-2']);
    expect(result.current.draft.selections.projectIds).toEqual(['p-1']);
    expect(result.current.draft.selections.bulletIds).toEqual([]);
    expect(result.current.draft.selections.workHistoryBulletIds).toEqual([]);
  });
});
