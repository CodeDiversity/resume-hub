import { describe, it, expect } from 'vitest';
import reducer, {
  nextStep,
  previousStep,
  setStep,
  setMetadata,
  updateMetadata,
  setSelectedBulletIds,
  setWorkHistoryBulletIds,
  setSelectedSkillIds,
  setSelectedProjectIds,
  setSections,
  reorderSections,
  setSectionVisibility,
  setResume,
} from '@/features/resumes/redux/builderSlice';
import { type ResumeBuilderDraft } from '@/features/resumes/components/build-resume/types';
import type { Resume } from '@/services/resumes';

describe('builderSlice', () => {
  const initialState: ResumeBuilderDraft = {
    currentStep: 'personal-info',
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

  it('should handle initial state', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('should handle nextStep', () => {
    const actual = reducer(initialState, nextStep());
    expect(actual.currentStep).toBe('experience');
  });

  it('should handle previousStep', () => {
    const stateWithStep: ResumeBuilderDraft = {
      ...initialState,
      currentStep: 'experience',
    };
    const actual = reducer(stateWithStep, previousStep());
    expect(actual.currentStep).toBe('personal-info');
  });

  it('should handle setStep', () => {
    const actual = reducer(initialState, setStep('review-export'));
    expect(actual.currentStep).toBe('review-export');
  });

  it('should handle setMetadata', () => {
    const metadata = { name: 'New Resume', jobId: 'job-123' };
    const actual = reducer(initialState, setMetadata(metadata));
    expect(actual.metadata).toEqual(metadata);
  });

  it('should handle updateMetadata', () => {
    const actual = reducer(initialState, updateMetadata({ name: 'Updated Name' }));
    expect(actual.metadata.name).toBe('Updated Name');
  });

  it('should handle setSelectedBulletIds', () => {
    const ids = ['1', '2'];
    const actual = reducer(initialState, setSelectedBulletIds(ids));
    expect(actual.selections.bulletIds).toEqual(ids);
  });

  it('should handle setWorkHistoryBulletIds', () => {
    const ids = ['1', '2'];
    const actual = reducer(initialState, setWorkHistoryBulletIds(ids));
    expect(actual.selections.workHistoryBulletIds).toEqual(ids);
  });

  it('should handle setSelectedSkillIds', () => {
    const ids = ['1', '2'];
    const actual = reducer(initialState, setSelectedSkillIds(ids));
    expect(actual.selections.skillIds).toEqual(ids);
  });

  it('should handle setSelectedProjectIds', () => {
    const ids = ['1', '2'];
    const actual = reducer(initialState, setSelectedProjectIds(ids));
    expect(actual.selections.projectIds).toEqual(ids);
  });

  it('should handle setSections', () => {
    const sections = [{ title: 'Section 1', bulletIds: [], order: 0 }];
    const actual = reducer(initialState, setSections(sections));
    expect(actual.sections).toEqual(sections);
  });

  it('should handle reorderSections', () => {
    const sections = [
      { title: 'Section 0', bulletIds: [], order: 0 },
      { title: 'Section 1', bulletIds: [], order: 1 },
    ];
    const stateWithSections = { ...initialState, sections };
    const actual = reducer(stateWithSections, reorderSections({ from: 0, to: 1 }));
    expect(actual.sections[0].title).toBe('Section 1');
    expect(actual.sections[1].title).toBe('Section 0');
    expect(actual.sections[0].order).toBe(0);
    expect(actual.sections[1].order).toBe(1);
  });

  it('should handle setSectionVisibility', () => {
    const sections = [{ title: 'Section 1', bulletIds: [], order: 0, visible: true }];
    const stateWithSections = { ...initialState, sections };
    const actual = reducer(stateWithSections, setSectionVisibility({ index: 0, visible: false }));
    expect(actual.sections[0].visible).toBe(false);
  });

  it('should handle setResume', () => {
    const resume = {
      id: 'resume-1',
      name: 'Resume 1',
      jobId: 'job-1',
      sections: [
        { title: 'Section 1', bulletIds: ['b1'], type: 'work-history', visible: true },
        { title: 'Skills', bulletIds: ['s1'], type: 'skills', visible: true },
        { title: 'Projects', bulletIds: ['p1'], type: 'projects', visible: true },
      ],
    };
    const actual = reducer(initialState, setResume(resume as unknown as Resume));
    expect(actual.metadata.name).toBe('Resume 1');
    expect(actual.metadata.jobId).toBe('job-1');
    expect(actual.sections).toHaveLength(3);
    expect(actual.selections.workHistoryBulletIds).toEqual(['b1']);
    expect(actual.selections.skillIds).toEqual(['s1']);
    expect(actual.selections.projectIds).toEqual(['p1']);
  });
});
