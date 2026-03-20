import { KeywordMatch, KeywordAnalysis, UserProfile, MissingKeyword, Provenance, BulletLibrary, Suggestion } from './types';
export interface PriorityScoreResult {
    priorityScore: number;
    priorityFactors: {
        gapSeverity: number;
        scoreImpact: number;
        actionability: number;
        frequency: number;
    };
}
export declare class ParserEngineService {
    private taxonomyMap;
    private keywordRegex;
    mapProfileToKeywords(profile: UserProfile): Map<string, {
        maxScore: number;
        provenance: Provenance[];
    }>;
    constructor();
    private initializeTaxonomy;
    extractKeywords(text: string): KeywordMatch[];
    extractResponsibilities(text: string): string[];
    analyzeJobDescription(jobDescription: string, profile: UserProfile, library?: BulletLibrary): KeywordAnalysis;
    private buildBreakdown;
    private collectJobConceptCandidates;
    private collectProfilePhraseEvidence;
    private normalizeText;
    private buildNgrams;
    private normalizeInline;
    private resolveCanonicalAndCategory;
    private mapPhraseCategory;
    private getPhraseQuality;
    private pickWinningCandidate;
    private resolveFinalMatchType;
    private buildMatchedRationale;
    private buildMissingRationale;
    private buildScoreFactors;
    private buildMissingScoreFactors;
    private buildEvidence;
    private generateSuggestions;
    private generateSummary;
    computeRecommendationPriority(missing: MissingKeyword, suggestion?: Suggestion): PriorityScoreResult;
}
