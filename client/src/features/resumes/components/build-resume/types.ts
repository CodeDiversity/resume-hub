// Re-export types from shared config for type safety
// These must match the values in shared/src/resume-template-config.ts
export type TemplateId = 'classic' | 'modern' | 'minimal';
export type FontFamily = 'Roboto' | 'Open Sans' | 'Lato' | 'Arial';

export const RESUME_BUILDER_STAGES = [
  'personal-info',
  'experience',
  'projects',
  'skills',
  'education',
  'review-export'
] as const;

export type ResumeBuilderStageId = (typeof RESUME_BUILDER_STAGES)[number];

export interface ResumeBuilderMetadata {
  name: string;
  jobId?: string | null;
}

export interface ResumeBuilderSelections {
  bulletIds: string[];
  workHistoryBulletIds: string[];
  skillIds: string[];
  projectIds: string[];
}

export interface ResumeSectionNode {
  title: string;
  bulletIds: string[];
  visible?: boolean;
  order: number;
  type?: string;
}

export interface ResumeBuilderStyling {
  templateId: TemplateId;
  themeColor: string;
  fontFamily: FontFamily;
}

export interface ResumeBuilderDraft {
  currentStep: ResumeBuilderStageId;
  metadata: ResumeBuilderMetadata;
  selections: ResumeBuilderSelections;
  sections: ResumeSectionNode[];
  styling: ResumeBuilderStyling;
}

export type ResumeBuilderAction =
  | { type: 'step/next' }
  | { type: 'step/previous' }
  | { type: 'step/set'; payload: ResumeBuilderStageId }
  | { type: 'metadata/set'; payload: ResumeBuilderMetadata }
  | { type: 'metadata/update'; payload: Partial<ResumeBuilderMetadata> }
  | { type: 'selections/set-bullets'; payload: string[] }
  | { type: 'selections/set-work-history-bullets'; payload: string[] }
  | { type: 'selections/set-skills'; payload: string[] }
  | { type: 'selections/set-projects'; payload: string[] }
  | { type: 'sections/set'; payload: ResumeSectionNode[] }
  | { type: 'sections/reorder'; payload: { from: number; to: number } }
  | { type: 'sections/set-visibility'; payload: { index: number; visible: boolean } }
  | { type: 'styling/set-template'; payload: TemplateId }
  | { type: 'styling/set-theme-color'; payload: string }
  | { type: 'styling/set-font-family'; payload: FontFamily }
  | { type: 'styling/set'; payload: ResumeBuilderStyling }
  | { type: 'styling/reset' };
