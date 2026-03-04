import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';

import { useResumeBuilderDraft } from '@/features/resumes/hooks/useResumeBuilderDraft';
import type { ResumeBuilderDraft } from '@/features/resumes/components/build-resume/types';

describe('useResumeBuilderDraft', () => {
  it('keeps work history selections independent from global bullets', () => {
    const initialDraft: ResumeBuilderDraft = {
      currentStep: 'select-content',
      metadata: { name: 'Draft', jobId: 'job-1' },
      selections: { bulletIds: ['b-1', 'b-2'], workHistoryBulletIds: ['wh-1'] },
      sections: [],
    };

    const { result } = renderHook(() => useResumeBuilderDraft(initialDraft));

    act(() => {
      result.current.actions.setWorkHistoryBulletIds(['wh-2']);
    });

    expect(result.current.draft.selections.bulletIds).toEqual(['b-1', 'b-2']);
    expect(result.current.draft.selections.workHistoryBulletIds).toEqual(['wh-2']);
  });

  it('keeps global bullet selections independent from work history bullets', () => {
    const initialDraft: ResumeBuilderDraft = {
      currentStep: 'select-content',
      metadata: { name: 'Draft', jobId: 'job-1' },
      selections: { bulletIds: ['b-1'], workHistoryBulletIds: ['wh-1', 'wh-2'] },
      sections: [],
    };

    const { result } = renderHook(() => useResumeBuilderDraft(initialDraft));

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
      currentStep: 'organize-sections',
      metadata: { name: 'Draft', jobId: 'job-2' },
      selections: { bulletIds: [], workHistoryBulletIds: [] },
      sections: initialSections,
    };

    const { result } = renderHook(() => useResumeBuilderDraft(initialDraft));

    act(() => {
      result.current.actions.setSectionVisibility(1, false);
      result.current.actions.reorderSections(2, 0);
    });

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
    const { result } = renderHook(() => useResumeBuilderDraft());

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
