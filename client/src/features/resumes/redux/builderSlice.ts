import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  RESUME_BUILDER_STAGES,
  type ResumeBuilderHeader,
  type ResumeBuilderDraft,
  type ResumeBuilderMetadata,
  type ResumeBuilderStageId,
  type ResumeBuilderStyling,
  type ResumeSectionNode,
  type BulletOverride,
  type ResumeBuilderCoverLetterDraft,
  createEmptyCoverLetterDraft,
} from '@/features/resumes/components/build-resume/types';
import type { Resume, ResumeSection } from '@/services/resumes';

// QuickSetupSelections interface for 30-second undo snapshot (REV-02)
interface QuickSetupSelections {
  skillIds: string[];
  projectIds: string[];
  workHistoryBulletIds: string[];
  coverLetterEnabled: boolean;
  resumeName: string;
  selectedJobId: string | null;
}

// BuilderState extends ResumeBuilderDraft with undo snapshot state
interface BuilderState extends ResumeBuilderDraft {
  quickSetupSnapshot: QuickSetupSelections | null;
  undoExpiresAt: number | null;
}

// Default template configuration - must match shared/src/resume-template-config.ts
const DEFAULT_STYLING: ResumeBuilderStyling = {
  templateId: 'classic',
  themeColor: '#333333',
  fontFamily: 'Roboto',
};

// Helper to check if a section is a work history section
const isWorkHistorySection = (section: { type?: string; title?: string }) =>
  section.type === 'work-history' || section.title === 'Work History';

// Deduplicate work history sections - keep only the first occurrence
const deduplicateSections = (sections: ResumeSectionNode[]): ResumeSectionNode[] => {
  const workHistoryIndices: number[] = [];
  sections.forEach((section, index) => {
    if (isWorkHistorySection(section)) {
      workHistoryIndices.push(index);
    }
  });

  if (workHistoryIndices.length > 1) {
    const firstWorkHistoryIndex = workHistoryIndices[0];
    return sections.filter((_, index) => !workHistoryIndices.includes(index) || index === firstWorkHistoryIndex);
  }
  return sections;
};

const createEmptyHeader = (): ResumeBuilderHeader => ({
  headerDisplayName: undefined,
  headerTitle: undefined,
  headerEmail: undefined,
  headerPhone: undefined,
  headerLinkedIn: undefined,
  headerWebsite: undefined,
  headerLocation: undefined,
});

const initialState: BuilderState = {
  currentStep: 'personal-info',
  metadata: {
    name: '',
    jobId: undefined,
  },
  header: createEmptyHeader(),
  selections: {
    bulletIds: [],
    workHistoryBulletIds: [],
    skillIds: [],
    projectIds: [],
  },
  sections: [],
  styling: DEFAULT_STYLING,
  coverLetter: createEmptyCoverLetterDraft(),
  bulletOverrides: {},
  // Undo snapshot state for 30-second undo window (REV-02)
  quickSetupSnapshot: null,
  undoExpiresAt: null,
};

const builderSlice = createSlice({
  name: 'builder',
  initialState,
  reducers: {
    nextStep: (state) => {
      const currentIndex = RESUME_BUILDER_STAGES.indexOf(state.currentStep);
      const nextIndex = Math.min(currentIndex + 1, RESUME_BUILDER_STAGES.length - 1);
      state.currentStep = RESUME_BUILDER_STAGES[nextIndex];
    },
    previousStep: (state) => {
      const currentIndex = RESUME_BUILDER_STAGES.indexOf(state.currentStep);
      const nextIndex = Math.max(currentIndex - 1, 0);
      state.currentStep = RESUME_BUILDER_STAGES[nextIndex];
    },
    setStep: (state, action: PayloadAction<ResumeBuilderStageId>) => {
      state.currentStep = action.payload;
    },
    setMetadata: (state, action: PayloadAction<ResumeBuilderMetadata>) => {
      state.metadata = action.payload;
    },
    updateMetadata: (state, action: PayloadAction<Partial<ResumeBuilderMetadata>>) => {
      state.metadata = { ...state.metadata, ...action.payload };
    },
    updateHeader: (state, action: PayloadAction<Partial<ResumeBuilderHeader>>) => {
      state.header = { ...state.header, ...action.payload };
    },
    setSelectedBulletIds: (state, action: PayloadAction<string[]>) => {
      state.selections.bulletIds = action.payload;
    },
    setWorkHistoryBulletIds: (state, action: PayloadAction<string[]>) => {
      state.selections.workHistoryBulletIds = action.payload;
    },
    setSelectedSkillIds: (state, action: PayloadAction<string[]>) => {
      state.selections.skillIds = action.payload;
    },
    setSelectedProjectIds: (state, action: PayloadAction<string[]>) => {
      state.selections.projectIds = action.payload;
    },
    setSections: (state, action: PayloadAction<ResumeSectionNode[]>) => {
      state.sections = deduplicateSections(action.payload);
    },
    reorderSections: (state, action: PayloadAction<{ from: number; to: number }>) => {
      const { from, to } = action.payload;
      if (from < 0 || to < 0 || from >= state.sections.length || to >= state.sections.length) {
        return;
      }
      const [moved] = state.sections.splice(from, 1);
      state.sections.splice(to, 0, moved);
      state.sections = state.sections.map((section, index) => ({ ...section, order: index }));
    },
    setSectionVisibility: (state, action: PayloadAction<{ index: number; visible: boolean }>) => {
      const { index, visible } = action.payload;
      if (state.sections[index]) {
        state.sections[index].visible = visible;
      }
    },
    setResume: (state, action: PayloadAction<Resume>) => {
      const resume = action.payload;
      state.metadata = {
        name: resume.name,
        jobId: resume.jobId,
      };
      state.header = {
        headerDisplayName: resume.headerDisplayName,
        headerTitle: resume.headerTitle,
        headerEmail: resume.headerEmail,
        headerPhone: resume.headerPhone,
        headerLinkedIn: resume.headerLinkedIn,
        headerWebsite: resume.headerWebsite,
        headerLocation: resume.headerLocation,
      };
      
      const mappedSections = (resume.sections || []).map((section: ResumeSection, index: number) => ({
        title: section.title,
        bulletIds: [...(section.bulletIds || [])],
        visible: section.visible !== false,
        type: section.type,
        order: index,
      }));
      state.sections = deduplicateSections(mappedSections);

      // Sync selections from sections
      const workHistorySection = state.sections.find(s => s.type === 'work-history');
      state.selections.workHistoryBulletIds = workHistorySection ? [...workHistorySection.bulletIds] : [];

      const skillsSection = state.sections.find(s => s.type === 'skills');
      state.selections.skillIds = skillsSection ? [...skillsSection.bulletIds] : [];

      const projectsSection = state.sections.find(s => s.type === 'projects');
      state.selections.projectIds = projectsSection ? [...projectsSection.bulletIds] : [];
    },
    setDraft: (state, action: PayloadAction<ResumeBuilderDraft>) => {
      // Preserve snapshot state when setting new draft (REV-02)
      return { ...action.payload, quickSetupSnapshot: state.quickSetupSnapshot, undoExpiresAt: state.undoExpiresAt };
    },
    setTemplate: (state, action: PayloadAction<ResumeBuilderStyling['templateId']>) => {
      state.styling.templateId = action.payload;
    },
    setThemeColor: (state, action: PayloadAction<string>) => {
      state.styling.themeColor = action.payload;
    },
    setFontFamily: (state, action: PayloadAction<ResumeBuilderStyling['fontFamily']>) => {
      state.styling.fontFamily = action.payload;
    },
    setStyling: (state, action: PayloadAction<ResumeBuilderStyling>) => {
      state.styling = action.payload;
    },
    resetStyling: (state) => {
      state.styling = DEFAULT_STYLING;
    },
    updateCoverLetterDraft: (state, action: PayloadAction<Partial<ResumeBuilderCoverLetterDraft>>) => {
      state.coverLetter = {
        ...state.coverLetter,
        ...action.payload,
        content: action.payload.content
          ? {
              ...state.coverLetter.content,
              ...action.payload.content,
            }
          : state.coverLetter.content,
      };
    },
    // Bullet override actions for reversible AI rewrites
    setBulletOverride: (state, action: PayloadAction<BulletOverride>) => {
      const { bulletId } = action.payload;
      if (!state.bulletOverrides) {
        state.bulletOverrides = {};
      }
      state.bulletOverrides[bulletId] = action.payload;
    },
    editBulletOverride: (state, action: PayloadAction<{ bulletId: string; rewrittenText: string }>) => {
      const { bulletId, rewrittenText } = action.payload;
      if (state.bulletOverrides?.[bulletId]) {
        state.bulletOverrides[bulletId].rewrittenText = rewrittenText;
        state.bulletOverrides[bulletId].timestamp = Date.now();
      }
    },
    removeBulletOverride: (state, action: PayloadAction<string>) => {
      const bulletId = action.payload;
      if (state.bulletOverrides) {
        delete state.bulletOverrides[bulletId];
      }
    },
    clearAllBulletOverrides: (state) => {
      state.bulletOverrides = {};
    },
    // Quick Setup undo snapshot reducers (REV-02)
    setQuickSetupSnapshot: (state, action: PayloadAction<QuickSetupSelections | null>) => {
      state.quickSetupSnapshot = action.payload;
    },
    setUndoExpiresAt: (state, action: PayloadAction<number | null>) => {
      state.undoExpiresAt = action.payload;
    },
    clearQuickSetupSnapshot: (state) => {
      state.quickSetupSnapshot = null;
      state.undoExpiresAt = null;
    },
    restoreQuickSetupFromSnapshot: (state) => {
      if (state.quickSetupSnapshot) {
        // Restore skillIds, projectIds, workHistoryBulletIds, coverLetterEnabled from snapshot into draft.selections
        state.selections = {
          bulletIds: [],
          workHistoryBulletIds: state.quickSetupSnapshot.workHistoryBulletIds,
          skillIds: state.quickSetupSnapshot.skillIds,
          projectIds: state.quickSetupSnapshot.projectIds,
        };
        if (state.coverLetter) {
          state.coverLetter.enabled = state.quickSetupSnapshot.coverLetterEnabled;
        }
        // Clear the snapshot after restoring
        state.quickSetupSnapshot = null;
        state.undoExpiresAt = null;
      }
    },
    resetBuilder: () => initialState,
  },
});

export const {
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
  setDraft,
  setTemplate,
  setThemeColor,
  setFontFamily,
  setStyling,
  resetStyling,
  updateCoverLetterDraft,
  setBulletOverride,
  editBulletOverride,
  removeBulletOverride,
  clearAllBulletOverrides,
  resetBuilder,
  // Quick Setup undo snapshot actions (REV-02)
  setQuickSetupSnapshot,
  setUndoExpiresAt,
  clearQuickSetupSnapshot,
  restoreQuickSetupFromSnapshot,
} = builderSlice.actions;

export default builderSlice.reducer;
