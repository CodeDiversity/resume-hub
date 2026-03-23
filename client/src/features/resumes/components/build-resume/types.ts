// Re-export types from shared config for type safety
// These must match the values in shared/src/resume-template-config.ts
import type { Bullet } from '@/services/bullets';
import type { CoverLetterContent } from '@/features/coverLetters/types/coverLetter';
export type TemplateId = 'classic' | 'modern' | 'minimal' | 'two-column' | 'executive' | 'bold';
export type FontFamily = 'Inter' | 'Roboto' | 'Open Sans' | 'Lato' | 'Source Sans 3' | 'Montserrat' | 'Lora' | 'Arial';

export const RESUME_BUILDER_STAGES = [
  'personal-info',
  'contact-header',
  'experience',
  'projects',
  'skills',
  'education',
  'cover-letter',
  'review-export'
] as const;

export type ResumeBuilderStageId = (typeof RESUME_BUILDER_STAGES)[number];

export interface ResumeBuilderMetadata {
  name: string;
  jobId?: string | null;
}

export interface ResumeBuilderHeader {
  headerDisplayName?: string | null;
  headerTitle?: string | null;
  headerEmail?: string | null;
  headerPhone?: string | null;
  headerLinkedIn?: string | null;
  headerWebsite?: string | null;
  headerLocation?: string | null;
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

export interface ResumeBuilderCoverLetterDraft {
  enabled: boolean;
  templateId?: string | null;
  templateName?: string | null;
  category?: string | null;
  content: CoverLetterContent;
  fontFamily?: FontFamily;
  dirty: boolean;
  hasUserEdited?: boolean;
}

export const createEmptyCoverLetterContent = (): CoverLetterContent => ({
  salutation: '',
  opening: '',
  body: [''],
  closing: '',
  signature: '',
});

export const createEmptyCoverLetterDraft = (): ResumeBuilderCoverLetterDraft => ({
  enabled: false,
  templateId: null,
  templateName: null,
  category: null,
  content: createEmptyCoverLetterContent(),
  fontFamily: undefined,
  dirty: false,
  hasUserEdited: false,
});

export interface ResumeBuilderDraft {
  currentStep: ResumeBuilderStageId;
  metadata: ResumeBuilderMetadata;
  header: ResumeBuilderHeader;
  selections: ResumeBuilderSelections;
  sections: ResumeSectionNode[];
  styling: ResumeBuilderStyling;
  coverLetter: ResumeBuilderCoverLetterDraft;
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

/**
 * Utility type for detecting stale overrides.
 * Compares override timestamps against canonical bullet updatedAt times.
 * Returns array of stale override IDs to be removed.
 */
export interface StaleOverrideDetector {
  (overrides: BulletOverrideMap, bullets: Bullet[]): string[];
}

/**
 * Detects stale overrides where the canonical bullet has been updated more recently.
 * @param overrides Map of bullet overrides (key is bulletId)
 * @param bullets Array of canonical bullets with updatedAt timestamps
 * @returns Array of stale override IDs to be removed
 */
export function detectAndClearStaleOverrides(overrides: BulletOverrideMap, bullets: Bullet[]): string[] {
  const staleIds: string[] = [];

  // Create a map for quick bullet lookup by ID
  const bulletMap = new Map(bullets.map(b => [b.id, b]));

  for (const [bulletId, override] of Object.entries(overrides)) {
    const canonicalBullet = bulletMap.get(bulletId);

    // If canonical bullet not found, don't mark as stale (bullet may have been deleted)
    if (!canonicalBullet) {
      continue;
    }

    // Parse canonical bullet's updatedAt (ISO string) to Unix ms
    const canonicalUpdatedAt = new Date(canonicalBullet.updatedAt).getTime();

    // Override timestamp is already in Unix ms
    const overrideTimestamp = override.timestamp;

    // If canonical is newer than override, mark as stale
    if (canonicalUpdatedAt > overrideTimestamp) {
      staleIds.push(bulletId);
    }
    // If canonical equals override, treat as fresh (don't mark stale)
    // If override is newer, also treat as fresh
  }

  return staleIds;
}

export type ResumeBuilderAction =
  | { type: 'step/next' }
  | { type: 'step/previous' }
  | { type: 'step/set'; payload: ResumeBuilderStageId }
  | { type: 'metadata/set'; payload: ResumeBuilderMetadata }
  | { type: 'metadata/update'; payload: Partial<ResumeBuilderMetadata> }
  | { type: 'header/update'; payload: Partial<ResumeBuilderHeader> }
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
  | { type: 'cover-letter/update'; payload: Partial<ResumeBuilderCoverLetterDraft> }
  | { type: 'bullet-override/set'; payload: BulletOverride }
  | { type: 'bullet-override/edit'; payload: { bulletId: string; rewrittenText: string } }
  | { type: 'bullet-override/remove'; payload: string }
  | { type: 'bullet-override/clear-all' };
