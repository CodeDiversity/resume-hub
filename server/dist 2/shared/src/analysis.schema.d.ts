import { z } from 'zod';
export declare const MatchTypeSchema: z.ZodEnum<{
    exact: "exact";
    expanded: "expanded";
    phrase_exact: "phrase_exact";
    phrase_partial: "phrase_partial";
    implied: "implied";
}>;
export type MatchType = z.infer<typeof MatchTypeSchema>;
export declare const GapTypeSchema: z.ZodEnum<{
    direct_missing: "direct_missing";
    phrase_gap: "phrase_gap";
    implied_recommendation: "implied_recommendation";
}>;
export type GapType = z.infer<typeof GapTypeSchema>;
export declare const ProvenanceSourceSchema: z.ZodEnum<{
    WorkHistory: "WorkHistory";
    Project: "Project";
    Skill: "Skill";
    Education: "Education";
    Training: "Training";
}>;
export declare const ProvenanceSchema: z.ZodObject<{
    source: z.ZodEnum<{
        WorkHistory: "WorkHistory";
        Project: "Project";
        Skill: "Skill";
        Education: "Education";
        Training: "Training";
    }>;
    detail: z.ZodString;
}, z.core.$strict>;
export type Provenance = z.infer<typeof ProvenanceSchema>;
export declare const ScoreFactorKindSchema: z.ZodUnion<readonly [z.ZodEnum<{
    exact: "exact";
    expanded: "expanded";
    phrase_exact: "phrase_exact";
    phrase_partial: "phrase_partial";
    implied: "implied";
}>, z.ZodEnum<{
    direct_missing: "direct_missing";
    phrase_gap: "phrase_gap";
    implied_recommendation: "implied_recommendation";
}>, z.ZodEnum<{
    priority: "priority";
    provenance: "provenance";
}>]>;
export declare const ScoreFactorSchema: z.ZodObject<{
    kind: z.ZodUnion<readonly [z.ZodEnum<{
        exact: "exact";
        expanded: "expanded";
        phrase_exact: "phrase_exact";
        phrase_partial: "phrase_partial";
        implied: "implied";
    }>, z.ZodEnum<{
        direct_missing: "direct_missing";
        phrase_gap: "phrase_gap";
        implied_recommendation: "implied_recommendation";
    }>, z.ZodEnum<{
        priority: "priority";
        provenance: "provenance";
    }>]>;
    label: z.ZodString;
    weight: z.ZodNumber;
    rationale: z.ZodString;
}, z.core.$strict>;
export type ScoreFactor = z.infer<typeof ScoreFactorSchema>;
export declare const EvidenceDetailSchema: z.ZodObject<{
    type: z.ZodEnum<{
        exact: "exact";
        expanded: "expanded";
        phrase_exact: "phrase_exact";
        phrase_partial: "phrase_partial";
        implied: "implied";
    }>;
    sourceTerm: z.ZodString;
    matchedTerm: z.ZodString;
    canonicalId: z.ZodString;
    rationale: z.ZodString;
    weight: z.ZodNumber;
}, z.core.$strict>;
export type EvidenceDetail = z.infer<typeof EvidenceDetailSchema>;
export declare const MatchedKeywordSchema: z.ZodObject<{
    canonicalId: z.ZodString;
    score: z.ZodNumber;
    isPriority: z.ZodBoolean;
    provenance: z.ZodArray<z.ZodObject<{
        source: z.ZodEnum<{
            WorkHistory: "WorkHistory";
            Project: "Project";
            Skill: "Skill";
            Education: "Education";
            Training: "Training";
        }>;
        detail: z.ZodString;
    }, z.core.$strict>>;
    category: z.ZodString;
    matchType: z.ZodOptional<z.ZodEnum<{
        exact: "exact";
        expanded: "expanded";
        phrase_exact: "phrase_exact";
        phrase_partial: "phrase_partial";
        implied: "implied";
    }>>;
    rationale: z.ZodOptional<z.ZodString>;
    sourceTerms: z.ZodOptional<z.ZodArray<z.ZodString>>;
    scoreFactors: z.ZodOptional<z.ZodArray<z.ZodObject<{
        kind: z.ZodUnion<readonly [z.ZodEnum<{
            exact: "exact";
            expanded: "expanded";
            phrase_exact: "phrase_exact";
            phrase_partial: "phrase_partial";
            implied: "implied";
        }>, z.ZodEnum<{
            direct_missing: "direct_missing";
            phrase_gap: "phrase_gap";
            implied_recommendation: "implied_recommendation";
        }>, z.ZodEnum<{
            priority: "priority";
            provenance: "provenance";
        }>]>;
        label: z.ZodString;
        weight: z.ZodNumber;
        rationale: z.ZodString;
    }, z.core.$strict>>>;
    priorityScore: z.ZodOptional<z.ZodNumber>;
    priorityFactors: z.ZodOptional<z.ZodObject<{
        gapSeverity: z.ZodNumber;
        scoreImpact: z.ZodNumber;
        actionability: z.ZodNumber;
        frequency: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strict>;
export type MatchedKeyword = z.infer<typeof MatchedKeywordSchema>;
export declare const MissingKeywordSchema: z.ZodObject<{
    canonicalId: z.ZodString;
    isPriority: z.ZodBoolean;
    category: z.ZodString;
    gapType: z.ZodOptional<z.ZodEnum<{
        direct_missing: "direct_missing";
        phrase_gap: "phrase_gap";
        implied_recommendation: "implied_recommendation";
    }>>;
    rationale: z.ZodOptional<z.ZodString>;
    sourceTerms: z.ZodOptional<z.ZodArray<z.ZodString>>;
    scoreFactors: z.ZodOptional<z.ZodArray<z.ZodObject<{
        kind: z.ZodUnion<readonly [z.ZodEnum<{
            exact: "exact";
            expanded: "expanded";
            phrase_exact: "phrase_exact";
            phrase_partial: "phrase_partial";
            implied: "implied";
        }>, z.ZodEnum<{
            direct_missing: "direct_missing";
            phrase_gap: "phrase_gap";
            implied_recommendation: "implied_recommendation";
        }>, z.ZodEnum<{
            priority: "priority";
            provenance: "provenance";
        }>]>;
        label: z.ZodString;
        weight: z.ZodNumber;
        rationale: z.ZodString;
    }, z.core.$strict>>>;
    priorityScore: z.ZodOptional<z.ZodNumber>;
    priorityFactors: z.ZodOptional<z.ZodObject<{
        gapSeverity: z.ZodNumber;
        scoreImpact: z.ZodNumber;
        actionability: z.ZodNumber;
        frequency: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strict>;
export type MissingKeyword = z.infer<typeof MissingKeywordSchema>;
export declare const BreakdownItemSchema: z.ZodObject<{
    canonicalId: z.ZodString;
    category: z.ZodString;
    title: z.ZodString;
    matchType: z.ZodOptional<z.ZodEnum<{
        exact: "exact";
        expanded: "expanded";
        phrase_exact: "phrase_exact";
        phrase_partial: "phrase_partial";
        implied: "implied";
    }>>;
    gapType: z.ZodOptional<z.ZodEnum<{
        direct_missing: "direct_missing";
        phrase_gap: "phrase_gap";
        implied_recommendation: "implied_recommendation";
    }>>;
    scoreContribution: z.ZodNumber;
    rationale: z.ZodString;
    sourceTerms: z.ZodArray<z.ZodString>;
    scoreFactors: z.ZodArray<z.ZodObject<{
        kind: z.ZodUnion<readonly [z.ZodEnum<{
            exact: "exact";
            expanded: "expanded";
            phrase_exact: "phrase_exact";
            phrase_partial: "phrase_partial";
            implied: "implied";
        }>, z.ZodEnum<{
            direct_missing: "direct_missing";
            phrase_gap: "phrase_gap";
            implied_recommendation: "implied_recommendation";
        }>, z.ZodEnum<{
            priority: "priority";
            provenance: "provenance";
        }>]>;
        label: z.ZodString;
        weight: z.ZodNumber;
        rationale: z.ZodString;
    }, z.core.$strict>>;
    evidence: z.ZodArray<z.ZodObject<{
        type: z.ZodEnum<{
            exact: "exact";
            expanded: "expanded";
            phrase_exact: "phrase_exact";
            phrase_partial: "phrase_partial";
            implied: "implied";
        }>;
        sourceTerm: z.ZodString;
        matchedTerm: z.ZodString;
        canonicalId: z.ZodString;
        rationale: z.ZodString;
        weight: z.ZodNumber;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type BreakdownItem = z.infer<typeof BreakdownItemSchema>;
export declare const BreakdownGroupSchema: z.ZodObject<{
    id: z.ZodString;
    title: z.ZodString;
    kind: z.ZodEnum<{
        matched: "matched";
        missing: "missing";
        advisory: "advisory";
    }>;
    items: z.ZodArray<z.ZodObject<{
        canonicalId: z.ZodString;
        category: z.ZodString;
        title: z.ZodString;
        matchType: z.ZodOptional<z.ZodEnum<{
            exact: "exact";
            expanded: "expanded";
            phrase_exact: "phrase_exact";
            phrase_partial: "phrase_partial";
            implied: "implied";
        }>>;
        gapType: z.ZodOptional<z.ZodEnum<{
            direct_missing: "direct_missing";
            phrase_gap: "phrase_gap";
            implied_recommendation: "implied_recommendation";
        }>>;
        scoreContribution: z.ZodNumber;
        rationale: z.ZodString;
        sourceTerms: z.ZodArray<z.ZodString>;
        scoreFactors: z.ZodArray<z.ZodObject<{
            kind: z.ZodUnion<readonly [z.ZodEnum<{
                exact: "exact";
                expanded: "expanded";
                phrase_exact: "phrase_exact";
                phrase_partial: "phrase_partial";
                implied: "implied";
            }>, z.ZodEnum<{
                direct_missing: "direct_missing";
                phrase_gap: "phrase_gap";
                implied_recommendation: "implied_recommendation";
            }>, z.ZodEnum<{
                priority: "priority";
                provenance: "provenance";
            }>]>;
            label: z.ZodString;
            weight: z.ZodNumber;
            rationale: z.ZodString;
        }, z.core.$strict>>;
        evidence: z.ZodArray<z.ZodObject<{
            type: z.ZodEnum<{
                exact: "exact";
                expanded: "expanded";
                phrase_exact: "phrase_exact";
                phrase_partial: "phrase_partial";
                implied: "implied";
            }>;
            sourceTerm: z.ZodString;
            matchedTerm: z.ZodString;
            canonicalId: z.ZodString;
            rationale: z.ZodString;
            weight: z.ZodNumber;
        }, z.core.$strict>>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type BreakdownGroup = z.infer<typeof BreakdownGroupSchema>;
export declare const ActionType: {
    readonly ADD_TO_RESUME: "ADD_TO_RESUME";
    readonly CREATE_CONTENT: "CREATE_CONTENT";
    readonly UPDATE_SKILLS: "UPDATE_SKILLS";
};
export declare const ActionTypeSchema: z.ZodEnum<{
    readonly ADD_TO_RESUME: "ADD_TO_RESUME";
    readonly CREATE_CONTENT: "CREATE_CONTENT";
    readonly UPDATE_SKILLS: "UPDATE_SKILLS";
}>;
export type ActionType = z.infer<typeof ActionTypeSchema>;
export declare const SuggestionCategory: {
    readonly EXISTING_BULLET: "EXISTING_BULLET";
    readonly EXISTING_SKILL: "EXISTING_SKILL";
    readonly CONTENT_GAP: "CONTENT_GAP";
};
export declare const SuggestionCategorySchema: z.ZodEnum<{
    readonly EXISTING_BULLET: "EXISTING_BULLET";
    readonly EXISTING_SKILL: "EXISTING_SKILL";
    readonly CONTENT_GAP: "CONTENT_GAP";
}>;
export type SuggestionCategory = z.infer<typeof SuggestionCategorySchema>;
export declare const SuggestionMetadataSchema: z.ZodObject<{
    bulletId: z.ZodOptional<z.ZodString>;
    skillId: z.ZodOptional<z.ZodString>;
    contentHint: z.ZodOptional<z.ZodString>;
    keyword: z.ZodOptional<z.ZodString>;
    category: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
export type SuggestionMetadata = z.infer<typeof SuggestionMetadataSchema>;
export declare const SuggestionSchema: z.ZodObject<{
    id: z.ZodString;
    keyword: z.ZodString;
    category: z.ZodEnum<{
        readonly EXISTING_BULLET: "EXISTING_BULLET";
        readonly EXISTING_SKILL: "EXISTING_SKILL";
        readonly CONTENT_GAP: "CONTENT_GAP";
    }>;
    action: z.ZodEnum<{
        readonly ADD_TO_RESUME: "ADD_TO_RESUME";
        readonly CREATE_CONTENT: "CREATE_CONTENT";
        readonly UPDATE_SKILLS: "UPDATE_SKILLS";
    }>;
    title: z.ZodString;
    description: z.ZodString;
    metadata: z.ZodObject<{
        bulletId: z.ZodOptional<z.ZodString>;
        skillId: z.ZodOptional<z.ZodString>;
        contentHint: z.ZodOptional<z.ZodString>;
        keyword: z.ZodOptional<z.ZodString>;
        category: z.ZodOptional<z.ZodString>;
    }, z.core.$strict>;
    rationale: z.ZodOptional<z.ZodString>;
    priorityScore: z.ZodOptional<z.ZodNumber>;
}, z.core.$strict>;
export type Suggestion = z.infer<typeof SuggestionSchema>;
export declare const JobAnalysisSchema: z.ZodObject<{
    score: z.ZodNumber;
    summary: z.ZodString;
    matched: z.ZodArray<z.ZodObject<{
        canonicalId: z.ZodString;
        score: z.ZodNumber;
        isPriority: z.ZodBoolean;
        provenance: z.ZodArray<z.ZodObject<{
            source: z.ZodEnum<{
                WorkHistory: "WorkHistory";
                Project: "Project";
                Skill: "Skill";
                Education: "Education";
                Training: "Training";
            }>;
            detail: z.ZodString;
        }, z.core.$strict>>;
        category: z.ZodString;
        matchType: z.ZodOptional<z.ZodEnum<{
            exact: "exact";
            expanded: "expanded";
            phrase_exact: "phrase_exact";
            phrase_partial: "phrase_partial";
            implied: "implied";
        }>>;
        rationale: z.ZodOptional<z.ZodString>;
        sourceTerms: z.ZodOptional<z.ZodArray<z.ZodString>>;
        scoreFactors: z.ZodOptional<z.ZodArray<z.ZodObject<{
            kind: z.ZodUnion<readonly [z.ZodEnum<{
                exact: "exact";
                expanded: "expanded";
                phrase_exact: "phrase_exact";
                phrase_partial: "phrase_partial";
                implied: "implied";
            }>, z.ZodEnum<{
                direct_missing: "direct_missing";
                phrase_gap: "phrase_gap";
                implied_recommendation: "implied_recommendation";
            }>, z.ZodEnum<{
                priority: "priority";
                provenance: "provenance";
            }>]>;
            label: z.ZodString;
            weight: z.ZodNumber;
            rationale: z.ZodString;
        }, z.core.$strict>>>;
        priorityScore: z.ZodOptional<z.ZodNumber>;
        priorityFactors: z.ZodOptional<z.ZodObject<{
            gapSeverity: z.ZodNumber;
            scoreImpact: z.ZodNumber;
            actionability: z.ZodNumber;
            frequency: z.ZodNumber;
        }, z.core.$strip>>;
    }, z.core.$strict>>;
    missing: z.ZodArray<z.ZodObject<{
        canonicalId: z.ZodString;
        isPriority: z.ZodBoolean;
        category: z.ZodString;
        gapType: z.ZodOptional<z.ZodEnum<{
            direct_missing: "direct_missing";
            phrase_gap: "phrase_gap";
            implied_recommendation: "implied_recommendation";
        }>>;
        rationale: z.ZodOptional<z.ZodString>;
        sourceTerms: z.ZodOptional<z.ZodArray<z.ZodString>>;
        scoreFactors: z.ZodOptional<z.ZodArray<z.ZodObject<{
            kind: z.ZodUnion<readonly [z.ZodEnum<{
                exact: "exact";
                expanded: "expanded";
                phrase_exact: "phrase_exact";
                phrase_partial: "phrase_partial";
                implied: "implied";
            }>, z.ZodEnum<{
                direct_missing: "direct_missing";
                phrase_gap: "phrase_gap";
                implied_recommendation: "implied_recommendation";
            }>, z.ZodEnum<{
                priority: "priority";
                provenance: "provenance";
            }>]>;
            label: z.ZodString;
            weight: z.ZodNumber;
            rationale: z.ZodString;
        }, z.core.$strict>>>;
        priorityScore: z.ZodOptional<z.ZodNumber>;
        priorityFactors: z.ZodOptional<z.ZodObject<{
            gapSeverity: z.ZodNumber;
            scoreImpact: z.ZodNumber;
            actionability: z.ZodNumber;
            frequency: z.ZodNumber;
        }, z.core.$strip>>;
    }, z.core.$strict>>;
    suggestions: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        keyword: z.ZodString;
        category: z.ZodEnum<{
            readonly EXISTING_BULLET: "EXISTING_BULLET";
            readonly EXISTING_SKILL: "EXISTING_SKILL";
            readonly CONTENT_GAP: "CONTENT_GAP";
        }>;
        action: z.ZodEnum<{
            readonly ADD_TO_RESUME: "ADD_TO_RESUME";
            readonly CREATE_CONTENT: "CREATE_CONTENT";
            readonly UPDATE_SKILLS: "UPDATE_SKILLS";
        }>;
        title: z.ZodString;
        description: z.ZodString;
        metadata: z.ZodObject<{
            bulletId: z.ZodOptional<z.ZodString>;
            skillId: z.ZodOptional<z.ZodString>;
            contentHint: z.ZodOptional<z.ZodString>;
            keyword: z.ZodOptional<z.ZodString>;
            category: z.ZodOptional<z.ZodString>;
        }, z.core.$strict>;
        rationale: z.ZodOptional<z.ZodString>;
        priorityScore: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strict>>;
    breakdown: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        title: z.ZodString;
        kind: z.ZodEnum<{
            matched: "matched";
            missing: "missing";
            advisory: "advisory";
        }>;
        items: z.ZodArray<z.ZodObject<{
            canonicalId: z.ZodString;
            category: z.ZodString;
            title: z.ZodString;
            matchType: z.ZodOptional<z.ZodEnum<{
                exact: "exact";
                expanded: "expanded";
                phrase_exact: "phrase_exact";
                phrase_partial: "phrase_partial";
                implied: "implied";
            }>>;
            gapType: z.ZodOptional<z.ZodEnum<{
                direct_missing: "direct_missing";
                phrase_gap: "phrase_gap";
                implied_recommendation: "implied_recommendation";
            }>>;
            scoreContribution: z.ZodNumber;
            rationale: z.ZodString;
            sourceTerms: z.ZodArray<z.ZodString>;
            scoreFactors: z.ZodArray<z.ZodObject<{
                kind: z.ZodUnion<readonly [z.ZodEnum<{
                    exact: "exact";
                    expanded: "expanded";
                    phrase_exact: "phrase_exact";
                    phrase_partial: "phrase_partial";
                    implied: "implied";
                }>, z.ZodEnum<{
                    direct_missing: "direct_missing";
                    phrase_gap: "phrase_gap";
                    implied_recommendation: "implied_recommendation";
                }>, z.ZodEnum<{
                    priority: "priority";
                    provenance: "provenance";
                }>]>;
                label: z.ZodString;
                weight: z.ZodNumber;
                rationale: z.ZodString;
            }, z.core.$strict>>;
            evidence: z.ZodArray<z.ZodObject<{
                type: z.ZodEnum<{
                    exact: "exact";
                    expanded: "expanded";
                    phrase_exact: "phrase_exact";
                    phrase_partial: "phrase_partial";
                    implied: "implied";
                }>;
                sourceTerm: z.ZodString;
                matchedTerm: z.ZodString;
                canonicalId: z.ZodString;
                rationale: z.ZodString;
                weight: z.ZodNumber;
            }, z.core.$strict>>;
        }, z.core.$strict>>;
    }, z.core.$strict>>;
    keywords: z.ZodArray<z.ZodObject<{
        text: z.ZodString;
        category: z.ZodString;
        startIndex: z.ZodNumber;
        length: z.ZodNumber;
        canonicalId: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strict>;
export type JobAnalysis = z.infer<typeof JobAnalysisSchema>;
export type KeywordAnalysis = JobAnalysis;
