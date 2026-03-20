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
} from '@/features/resumes/components/build-resume/types';
import type { Resume, ResumeSection } from '@/services/resumes';

// Default template configuration - must match shared/src/resume-template-config.ts
const DEFAULT_STYLING: ResumeBuilderStyling = {
  templateId: 'classic',
  themeColor: '#333333',
  fontFamily: 'Roboto',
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

const initialState: ResumeBuilderDraft = {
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
  bulletOverrides: {},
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
      const sections = action.payload;

      // Find all work history section indices (type='work-history' OR title='Work History')
      const workHistoryIndices: number[] = [];
      sections.forEach((section, index) => {
        if (section.type === 'work-history' || section.title === 'Work History') {
          workHistoryIndices.push(index);
        }
      });

      // If there are multiple work history sections, keep only the first and remove duplicates
      if (workHistoryIndices.length > 1) {
        const firstWorkHistoryIndex = workHistoryIndices[0];
        state.sections = sections.filter((_, index) => !workHistoryIndices.includes(index) || index === firstWorkHistoryIndex);
      } else {
        state.sections = sections;
      }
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
      
      state.sections = (resume.sections || []).map((section: ResumeSection, index: number) => ({
        title: section.title,
        bulletIds: [...(section.bulletIds || [])],
        visible: section.visible !== false,
        type: section.type,
        order: index,
      }));

      // Sync selections from sections
      const workHistorySection = state.sections.find(s => s.type === 'work-history');
      state.selections.workHistoryBulletIds = workHistorySection ? [...workHistorySection.bulletIds] : [];

      const skillsSection = state.sections.find(s => s.type === 'skills');
      state.selections.skillIds = skillsSection ? [...skillsSection.bulletIds] : [];

      const projectsSection = state.sections.find(s => s.type === 'projects');
      state.selections.projectIds = projectsSection ? [...projectsSection.bulletIds] : [];
    },
    setDraft: (_state, action: PayloadAction<ResumeBuilderDraft>) => {
      return { ...action.payload };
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
  setBulletOverride,
  editBulletOverride,
  removeBulletOverride,
  clearAllBulletOverrides,
  resetBuilder,
} = builderSlice.actions;

export default builderSlice.reducer;
