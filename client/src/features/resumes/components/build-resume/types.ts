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
  bulletOverrides: BulletOverrideMap;
}

/**
 * Represents a reversible AI rewrite of a single bullet.
 * Stored in draft state only - does not mutate the bullet library.
 */
export interface BulletOverride {
  bulletId: string;
  originalText: string;
  rewrittenText: string;
  rationale: string;
  source: 'ai-rewrite';
  timestamp: number;
}

export type BulletOverrideMap = Record<string, BulletOverride>;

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
  | { type: 'styling/reset' }
  | { type: 'bullet-override/set'; payload: BulletOverride }
  | { type: 'bullet-override/edit'; payload: { bulletId: string; rewrittenText: string } }
  | { type: 'bullet-override/remove'; payload: string }
  | { type: 'bullet-override/clear-all' };
