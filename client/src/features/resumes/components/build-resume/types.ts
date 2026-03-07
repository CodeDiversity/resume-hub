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

export interface ResumeBuilderDraft {
  currentStep: ResumeBuilderStageId;
  metadata: ResumeBuilderMetadata;
  selections: ResumeBuilderSelections;
  sections: ResumeSectionNode[];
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
  | { type: 'sections/set-visibility'; payload: { index: number; visible: boolean } };
