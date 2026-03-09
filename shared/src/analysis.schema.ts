import { z } from 'zod';

export const MatchTypeSchema = z.enum([
  'exact',
  'expanded',
  'phrase_exact',
  'phrase_partial',
  'implied',
]);
export type MatchType = z.infer<typeof MatchTypeSchema>;

export const GapTypeSchema = z.enum([
  'direct_missing',
  'phrase_gap',
  'implied_recommendation',
]);
export type GapType = z.infer<typeof GapTypeSchema>;

export const ProvenanceSourceSchema = z.enum([
  'WorkHistory',
  'Project',
  'Skill',
  'Education',
  'Training',
]);

export const ProvenanceSchema = z.object({
  source: ProvenanceSourceSchema,
  detail: z.string(),
}).strict();
export type Provenance = z.infer<typeof ProvenanceSchema>;

export const ScoreFactorKindSchema = z.union([
  MatchTypeSchema,
  GapTypeSchema,
  z.enum(['priority', 'provenance']),
]);

export const ScoreFactorSchema = z.object({
  kind: ScoreFactorKindSchema,
  label: z.string(),
  weight: z.number(),
  rationale: z.string(),
}).strict();
export type ScoreFactor = z.infer<typeof ScoreFactorSchema>;

export const EvidenceDetailSchema = z.object({
  type: MatchTypeSchema,
  sourceTerm: z.string(),
  matchedTerm: z.string(),
  canonicalId: z.string(),
  rationale: z.string(),
  weight: z.number(),
}).strict();
export type EvidenceDetail = z.infer<typeof EvidenceDetailSchema>;

export const MatchedKeywordSchema = z.object({
  canonicalId: z.string(),
  score: z.number(),
  isPriority: z.boolean(),
  provenance: z.array(ProvenanceSchema),
  category: z.string(),
  matchType: MatchTypeSchema.optional(),
  rationale: z.string().optional(),
  sourceTerms: z.array(z.string()).optional(),
  scoreFactors: z.array(ScoreFactorSchema).optional(),
  priorityScore: z.number().optional(),
  priorityFactors: z.object({
    gapSeverity: z.number(),
    scoreImpact: z.number(),
    actionability: z.number(),
    frequency: z.number(),
  }).optional(),
}).strict();
export type MatchedKeyword = z.infer<typeof MatchedKeywordSchema>;

export const MissingKeywordSchema = z.object({
  canonicalId: z.string(),
  isPriority: z.boolean(),
  category: z.string(),
  gapType: GapTypeSchema.optional(),
  rationale: z.string().optional(),
  sourceTerms: z.array(z.string()).optional(),
  scoreFactors: z.array(ScoreFactorSchema).optional(),
  priorityScore: z.number().optional(),
  priorityFactors: z.object({
    gapSeverity: z.number(),
    scoreImpact: z.number(),
    actionability: z.number(),
    frequency: z.number(),
  }).optional(),
}).strict();
export type MissingKeyword = z.infer<typeof MissingKeywordSchema>;

export const BreakdownItemSchema = z.object({
  canonicalId: z.string(),
  category: z.string(),
  title: z.string(),
  matchType: MatchTypeSchema.optional(),
  gapType: GapTypeSchema.optional(),
  scoreContribution: z.number(),
  rationale: z.string(),
  sourceTerms: z.array(z.string()),
  scoreFactors: z.array(ScoreFactorSchema),
  evidence: z.array(EvidenceDetailSchema),
}).strict();
export type BreakdownItem = z.infer<typeof BreakdownItemSchema>;

export const BreakdownGroupSchema = z.object({
  id: z.string(),
  title: z.string(),
  kind: z.enum(['matched', 'missing', 'advisory']),
  items: z.array(BreakdownItemSchema),
}).strict();
export type BreakdownGroup = z.infer<typeof BreakdownGroupSchema>;

export const ActionType = {
  ADD_TO_RESUME: 'ADD_TO_RESUME',
  CREATE_CONTENT: 'CREATE_CONTENT',
  UPDATE_SKILLS: 'UPDATE_SKILLS',
} as const;
export const ActionTypeSchema = z.nativeEnum(ActionType);
export type ActionType = z.infer<typeof ActionTypeSchema>;

export const SuggestionCategory = {
  EXISTING_BULLET: 'EXISTING_BULLET',
  EXISTING_SKILL: 'EXISTING_SKILL',
  CONTENT_GAP: 'CONTENT_GAP',
} as const;
export const SuggestionCategorySchema = z.nativeEnum(SuggestionCategory);
export type SuggestionCategory = z.infer<typeof SuggestionCategorySchema>;

export const SuggestionMetadataSchema = z.object({
  bulletId: z.string().optional(),
  skillId: z.string().optional(),
  contentHint: z.string().optional(),
  keyword: z.string().optional(),
  category: z.string().optional(),
}).strict();
export type SuggestionMetadata = z.infer<typeof SuggestionMetadataSchema>;

export const SuggestionSchema = z.object({
  id: z.string(),
  keyword: z.string(),
  category: SuggestionCategorySchema,
  action: ActionTypeSchema,
  title: z.string(),
  description: z.string(),
  metadata: SuggestionMetadataSchema,
  rationale: z.string().optional(),
  priorityScore: z.number().optional(),
}).strict();
export type Suggestion = z.infer<typeof SuggestionSchema>;

export const JobAnalysisSchema = z.object({
  score: z.number().int().min(0).max(100),
  summary: z.string(),
  matched: z.array(MatchedKeywordSchema),
  missing: z.array(MissingKeywordSchema),
  suggestions: z.array(SuggestionSchema),
  breakdown: z.array(BreakdownGroupSchema),
  keywords: z.array(z.object({
    text: z.string(),
    category: z.string(),
    startIndex: z.number(),
    length: z.number(),
    canonicalId: z.string(),
  })),
}).strict();

export type JobAnalysis = z.infer<typeof JobAnalysisSchema>;
export type KeywordAnalysis = JobAnalysis;
