"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JobAnalysisSchema = exports.SuggestionSchema = exports.SuggestionMetadataSchema = exports.SuggestionCategorySchema = exports.SuggestionCategory = exports.ActionTypeSchema = exports.ActionType = exports.BreakdownGroupSchema = exports.BreakdownItemSchema = exports.MissingKeywordSchema = exports.MatchedKeywordSchema = exports.EvidenceDetailSchema = exports.ScoreFactorSchema = exports.ScoreFactorKindSchema = exports.ProvenanceSchema = exports.ProvenanceSourceSchema = exports.GapTypeSchema = exports.MatchTypeSchema = void 0;
const zod_1 = require("zod");
exports.MatchTypeSchema = zod_1.z.enum([
    'exact',
    'expanded',
    'phrase_exact',
    'phrase_partial',
    'implied',
]);
exports.GapTypeSchema = zod_1.z.enum([
    'direct_missing',
    'phrase_gap',
    'implied_recommendation',
]);
exports.ProvenanceSourceSchema = zod_1.z.enum([
    'WorkHistory',
    'Project',
    'Skill',
    'Education',
    'Training',
]);
exports.ProvenanceSchema = zod_1.z.object({
    source: exports.ProvenanceSourceSchema,
    detail: zod_1.z.string(),
}).strict();
exports.ScoreFactorKindSchema = zod_1.z.union([
    exports.MatchTypeSchema,
    exports.GapTypeSchema,
    zod_1.z.enum(['priority', 'provenance']),
]);
exports.ScoreFactorSchema = zod_1.z.object({
    kind: exports.ScoreFactorKindSchema,
    label: zod_1.z.string(),
    weight: zod_1.z.number(),
    rationale: zod_1.z.string(),
}).strict();
exports.EvidenceDetailSchema = zod_1.z.object({
    type: exports.MatchTypeSchema,
    sourceTerm: zod_1.z.string(),
    matchedTerm: zod_1.z.string(),
    canonicalId: zod_1.z.string(),
    rationale: zod_1.z.string(),
    weight: zod_1.z.number(),
}).strict();
exports.MatchedKeywordSchema = zod_1.z.object({
    canonicalId: zod_1.z.string(),
    score: zod_1.z.number(),
    isPriority: zod_1.z.boolean(),
    provenance: zod_1.z.array(exports.ProvenanceSchema),
    category: zod_1.z.string(),
    matchType: exports.MatchTypeSchema.optional(),
    rationale: zod_1.z.string().optional(),
    sourceTerms: zod_1.z.array(zod_1.z.string()).optional(),
    scoreFactors: zod_1.z.array(exports.ScoreFactorSchema).optional(),
    priorityScore: zod_1.z.number().optional(),
    priorityFactors: zod_1.z.object({
        gapSeverity: zod_1.z.number(),
        scoreImpact: zod_1.z.number(),
        actionability: zod_1.z.number(),
        frequency: zod_1.z.number(),
    }).optional(),
}).strict();
exports.MissingKeywordSchema = zod_1.z.object({
    canonicalId: zod_1.z.string(),
    isPriority: zod_1.z.boolean(),
    category: zod_1.z.string(),
    gapType: exports.GapTypeSchema.optional(),
    rationale: zod_1.z.string().optional(),
    sourceTerms: zod_1.z.array(zod_1.z.string()).optional(),
    scoreFactors: zod_1.z.array(exports.ScoreFactorSchema).optional(),
    priorityScore: zod_1.z.number().optional(),
    priorityFactors: zod_1.z.object({
        gapSeverity: zod_1.z.number(),
        scoreImpact: zod_1.z.number(),
        actionability: zod_1.z.number(),
        frequency: zod_1.z.number(),
    }).optional(),
}).strict();
exports.BreakdownItemSchema = zod_1.z.object({
    canonicalId: zod_1.z.string(),
    category: zod_1.z.string(),
    title: zod_1.z.string(),
    matchType: exports.MatchTypeSchema.optional(),
    gapType: exports.GapTypeSchema.optional(),
    scoreContribution: zod_1.z.number(),
    rationale: zod_1.z.string(),
    sourceTerms: zod_1.z.array(zod_1.z.string()),
    scoreFactors: zod_1.z.array(exports.ScoreFactorSchema),
    evidence: zod_1.z.array(exports.EvidenceDetailSchema),
}).strict();
exports.BreakdownGroupSchema = zod_1.z.object({
    id: zod_1.z.string(),
    title: zod_1.z.string(),
    kind: zod_1.z.enum(['matched', 'missing', 'advisory']),
    items: zod_1.z.array(exports.BreakdownItemSchema),
}).strict();
exports.ActionType = {
    ADD_TO_RESUME: 'ADD_TO_RESUME',
    CREATE_CONTENT: 'CREATE_CONTENT',
    UPDATE_SKILLS: 'UPDATE_SKILLS',
};
exports.ActionTypeSchema = zod_1.z.nativeEnum(exports.ActionType);
exports.SuggestionCategory = {
    EXISTING_BULLET: 'EXISTING_BULLET',
    EXISTING_SKILL: 'EXISTING_SKILL',
    CONTENT_GAP: 'CONTENT_GAP',
};
exports.SuggestionCategorySchema = zod_1.z.nativeEnum(exports.SuggestionCategory);
exports.SuggestionMetadataSchema = zod_1.z.object({
    bulletId: zod_1.z.string().optional(),
    skillId: zod_1.z.string().optional(),
    contentHint: zod_1.z.string().optional(),
    keyword: zod_1.z.string().optional(),
    category: zod_1.z.string().optional(),
}).strict();
exports.SuggestionSchema = zod_1.z.object({
    id: zod_1.z.string(),
    keyword: zod_1.z.string(),
    category: exports.SuggestionCategorySchema,
    action: exports.ActionTypeSchema,
    title: zod_1.z.string(),
    description: zod_1.z.string(),
    metadata: exports.SuggestionMetadataSchema,
    rationale: zod_1.z.string().optional(),
    priorityScore: zod_1.z.number().optional(),
}).strict();
exports.JobAnalysisSchema = zod_1.z.object({
    score: zod_1.z.number().int().min(0).max(100),
    summary: zod_1.z.string(),
    matched: zod_1.z.array(exports.MatchedKeywordSchema),
    missing: zod_1.z.array(exports.MissingKeywordSchema),
    suggestions: zod_1.z.array(exports.SuggestionSchema),
    breakdown: zod_1.z.array(exports.BreakdownGroupSchema),
    keywords: zod_1.z.array(zod_1.z.object({
        text: zod_1.z.string(),
        category: zod_1.z.string(),
        startIndex: zod_1.z.number(),
        length: zod_1.z.number(),
        canonicalId: zod_1.z.string(),
    })),
}).strict();
//# sourceMappingURL=analysis.schema.js.map