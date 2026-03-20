import type { BreakdownGroup, BreakdownItem, EvidenceDetail, GapType, KeywordAnalysis, MatchType, MatchedKeyword, MissingKeyword, Provenance, ScoreFactor, Suggestion, SuggestionMetadata } from '@shared/analysis.schema';
import { ActionType, SuggestionCategory } from '@shared/analysis.schema';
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
export declare enum Proficiency {
    BEGINNER = "BEGINNER",
    INTERMEDIATE = "INTERMEDIATE",
    ADVANCED = "ADVANCED",
    EXPERT = "EXPERT"
}
export interface UserProfile {
    workHistories: {
        title: string;
        company: string;
        description: string | null;
        bullets?: {
            text: string;
        }[];
    }[];
    projects: {
        name: string;
        description: string | null;
        highlights: string[];
    }[];
    skills: {
        name: string;
        proficiency: Proficiency;
    }[];
    education: {
        degree: string;
        fieldOfStudy: string;
        institution: string;
        description: string | null;
    }[];
    training: {
        courseName: string;
        provider: string;
        description: string | null;
    }[];
}
export interface BulletLibrary {
    bullets: {
        id: string;
        text: string;
    }[];
}
export type { BreakdownGroup, BreakdownItem, EvidenceDetail, GapType, KeywordAnalysis, MatchType, MatchedKeyword, MissingKeyword, Provenance, ScoreFactor, Suggestion, SuggestionMetadata, };
export { ActionType, SuggestionCategory };
