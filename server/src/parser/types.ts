export interface KeywordMatch {
  text: string;
  category: string;
  startIndex: number;
  length: number;
  canonicalId: string;
}

export interface TaxonomyItem {
  canonical: string;
  aliases: string[];
}

export interface Taxonomy {
  TECHNICAL: TaxonomyItem[];
  SOFT: TaxonomyItem[];
  TOOL: TaxonomyItem[];
}

export enum Proficiency {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
  EXPERT = 'EXPERT',
}

export interface Provenance {
  source: 'WorkHistory' | 'Project' | 'Skill' | 'Education' | 'Training';
  detail: string; // e.g., Job title, Project name, or the skill name itself
}

export interface UserProfile {
  workHistories: { title: string; company: string; description: string | null }[];
  projects: { name: string; description: string | null; highlights: string[] }[];
  skills: { name: string; proficiency: Proficiency }[];
  education: { degree: string; fieldOfStudy: string; institution: string; description: string | null }[];
  training: { courseName: string; provider: string; description: string | null }[];
}

export interface BulletLibrary {
  bullets: { id: string; text: string }[];
}

export interface MatchedKeyword {
  canonicalId: string;
  score: number;
  isPriority: boolean;
  provenance: Provenance[];
  category: string;
  matchType?: MatchType;
  rationale?: string;
  sourceTerms?: string[];
  scoreFactors?: ScoreFactor[];
}

export interface MissingKeyword {
  canonicalId: string;
  isPriority: boolean;
  category: string;
  gapType?: GapType;
  rationale?: string;
  sourceTerms?: string[];
  scoreFactors?: ScoreFactor[];
}

export type MatchType =
  | 'exact'
  | 'expanded'
  | 'phrase_exact'
  | 'phrase_partial'
  | 'implied';

export type GapType =
  | 'direct_missing'
  | 'phrase_gap'
  | 'implied_recommendation';

export interface ScoreFactor {
  kind: MatchType | GapType | 'priority' | 'provenance';
  label: string;
  weight: number;
  rationale: string;
}

export interface EvidenceDetail {
  type: MatchType;
  sourceTerm: string;
  matchedTerm: string;
  canonicalId: string;
  rationale: string;
  weight: number;
}

export interface BreakdownItem {
  canonicalId: string;
  category: string;
  title: string;
  matchType?: MatchType;
  gapType?: GapType;
  scoreContribution: number;
  rationale: string;
  sourceTerms: string[];
  scoreFactors: ScoreFactor[];
  evidence: EvidenceDetail[];
}

export interface BreakdownGroup {
  id: string;
  title: string;
  kind: 'matched' | 'missing' | 'advisory';
  items: BreakdownItem[];
}

export enum ActionType {
  ADD_TO_RESUME = 'ADD_TO_RESUME',
  CREATE_CONTENT = 'CREATE_CONTENT',
  UPDATE_SKILLS = 'UPDATE_SKILLS',
}

export enum SuggestionCategory {
  EXISTING_BULLET = 'EXISTING_BULLET',
  EXISTING_SKILL = 'EXISTING_SKILL',
  CONTENT_GAP = 'CONTENT_GAP',
}

export interface SuggestionMetadata {
  bulletId?: string;
  skillId?: string;
  contentHint?: string;
}

export interface Suggestion {
  id: string;
  keyword: string;
  category: SuggestionCategory;
  action: ActionType;
  title: string;
  description: string;
  metadata: SuggestionMetadata;
}

export interface KeywordAnalysis {
  score: number;
  summary: string;
  matched: MatchedKeyword[];
  missing: MissingKeyword[];
  suggestions: Suggestion[];
  breakdown: BreakdownGroup[];
}
