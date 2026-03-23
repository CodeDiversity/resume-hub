import { describe, it, expect } from 'vitest';
import reducer, {
  nextStep,
  previousStep,
  setStep,
  setMetadata,
  updateMetadata,
  updateHeader,
  setSelectedBulletIds,
  setWorkHistoryBulletIds,
  setSelectedSkillIds,
  setSelectedProjectIds,
  setSections,
  reorderSections,
  setSectionVisibility,
  setResume,
  setTemplate,
  setThemeColor,
  setFontFamily,
  setStyling,
  resetStyling,
  updateCoverLetterDraft,
} from '@/features/resumes/redux/builderSlice';
import {
  createEmptyCoverLetterDraft,
  type ResumeBuilderDraft,
} from '@/features/resumes/components/build-resume/types';
import type { Resume } from '@/services/resumes';

// Define default config values locally for tests
const DEFAULT_TEMPLATE_CONFIG = {
  templateId: 'classic' as const,
  themeColor: '#333333',
  fontFamily: 'Roboto' as const,
};

describe('builderSlice', () => {
  const initialState: ResumeBuilderDraft = {
    currentStep: 'personal-info',
    metadata: {
      name: '',
      jobId: undefined,
    },
    header: {
      headerDisplayName: undefined,
      headerTitle: undefined,
      headerEmail: undefined,
      headerPhone: undefined,
      headerLinkedIn: undefined,
      headerWebsite: undefined,
      headerLocation: undefined,
    },
    selections: {
      bulletIds: [],
      workHistoryBulletIds: [],
      skillIds: [],
      projectIds: [],
    },
    sections: [],
    styling: {
      templateId: DEFAULT_TEMPLATE_CONFIG.templateId,
      themeColor: DEFAULT_TEMPLATE_CONFIG.themeColor,
      fontFamily: DEFAULT_TEMPLATE_CONFIG.fontFamily,
    },
    coverLetter: createEmptyCoverLetterDraft(),
    bulletOverrides: {},
  };

  it('should handle initial state', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('should handle nextStep', () => {
    const actual = reducer(initialState, nextStep());
    expect(actual.currentStep).toBe('contact-header');
  });

  it('should handle previousStep', () => {
    const stateWithStep: ResumeBuilderDraft = {
      ...initialState,
      currentStep: 'experience',
    };
    const actual = reducer(stateWithStep, previousStep());
    expect(actual.currentStep).toBe('contact-header');
  });

  it('should move back to personal-info from contact-header', () => {
    const stateWithStep: ResumeBuilderDraft = {
      ...initialState,
      currentStep: 'contact-header',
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

  it('should handle updateHeader', () => {
    const actual = reducer(initialState, updateHeader({ headerDisplayName: 'Taylor Jones' }));
    expect(actual.header.headerDisplayName).toBe('Taylor Jones');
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
      headerDisplayName: 'Taylor Jones',
      headerTitle: 'Engineer',
      headerEmail: 'taylor@example.com',
      headerPhone: '(555) 555-5555',
      headerLinkedIn: 'https://linkedin.com/in/taylor',
      headerWebsite: 'https://taylor.dev',
      headerLocation: 'Brooklyn, NY',
      sections: [
        { title: 'Section 1', bulletIds: ['b1'], type: 'work-history', visible: true },
        { title: 'Skills', bulletIds: ['s1'], type: 'skills', visible: true },
        { title: 'Projects', bulletIds: ['p1'], type: 'projects', visible: true },
      ],
    };
    const actual = reducer(initialState, setResume(resume as unknown as Resume));
    expect(actual.metadata.name).toBe('Resume 1');
    expect(actual.metadata.jobId).toBe('job-1');
    expect(actual.header).toEqual({
      headerDisplayName: 'Taylor Jones',
      headerTitle: 'Engineer',
      headerEmail: 'taylor@example.com',
      headerPhone: '(555) 555-5555',
      headerLinkedIn: 'https://linkedin.com/in/taylor',
      headerWebsite: 'https://taylor.dev',
      headerLocation: 'Brooklyn, NY',
    });
    expect(actual.sections).toHaveLength(3);
    expect(actual.selections.workHistoryBulletIds).toEqual(['b1']);
    expect(actual.selections.skillIds).toEqual(['s1']);
    expect(actual.selections.projectIds).toEqual(['p1']);
  });

  it('should handle setTemplate', () => {
    const actual = reducer(initialState, setTemplate('modern'));
    expect(actual.styling.templateId).toBe('modern');
  });

  it('should handle setThemeColor', () => {
    const actual = reducer(initialState, setThemeColor('#FF5500'));
    expect(actual.styling.themeColor).toBe('#FF5500');
  });

  it('should handle setFontFamily', () => {
    const actual = reducer(initialState, setFontFamily('Open Sans'));
    expect(actual.styling.fontFamily).toBe('Open Sans');
  });

  it('should handle setStyling', () => {
    const newStyling = {
      templateId: 'minimal' as const,
      themeColor: '#000000',
      fontFamily: 'Arial' as const,
    };
    const actual = reducer(initialState, setStyling(newStyling));
    expect(actual.styling).toEqual(newStyling);
  });

  it('should handle resetStyling', () => {
    const stateWithCustomStyling = {
      ...initialState,
      styling: {
        templateId: 'modern' as const,
        themeColor: '#FF0000',
        fontFamily: 'Open Sans' as const,
      },
    };
    const actual = reducer(stateWithCustomStyling, resetStyling());
    expect(actual.styling).toEqual({
      templateId: DEFAULT_TEMPLATE_CONFIG.templateId,
      themeColor: DEFAULT_TEMPLATE_CONFIG.themeColor,
      fontFamily: DEFAULT_TEMPLATE_CONFIG.fontFamily,
    });
  });

  it('should initialize cover letter draft state', () => {
    const actual = reducer(undefined, { type: 'unknown' });
    expect(actual.coverLetter).toEqual(createEmptyCoverLetterDraft());
  });

  it('should handle updateCoverLetterDraft', () => {
    const actual = reducer(initialState, updateCoverLetterDraft({
      enabled: true,
      templateId: 'template-1',
      templateName: 'Technical Starter',
      category: 'Technical',
      dirty: true,
      content: {
        salutation: 'Dear Hiring Manager,',
        opening: 'I am excited to apply.',
      },
    }));

    expect(actual.coverLetter.enabled).toBe(true);
    expect(actual.coverLetter.templateId).toBe('template-1');
    expect(actual.coverLetter.content.salutation).toBe('Dear Hiring Manager,');
    expect(actual.coverLetter.content.opening).toBe('I am excited to apply.');
    expect(actual.coverLetter.content.body).toEqual(['']);
  });

  it('should move to cover-letter before review-export', () => {
    const stateWithStep: ResumeBuilderDraft = {
      ...initialState,
      currentStep: 'education',
    };
    const actual = reducer(stateWithStep, nextStep());
    expect(actual.currentStep).toBe('cover-letter');
  });

  it('should move back to cover-letter from review-export', () => {
    const stateWithStep: ResumeBuilderDraft = {
      ...initialState,
      currentStep: 'review-export',
    };
    const actual = reducer(stateWithStep, previousStep());
    expect(actual.currentStep).toBe('cover-letter');
  });
});
