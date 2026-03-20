export type NlpResourceCategory = 'technical' | 'tool' | 'role_phrase' | 'technical_concept';
export interface SynonymResourceEntry {
    canonical: string;
    category: Extract<NlpResourceCategory, 'technical' | 'tool'>;
    synonyms: string[];
    reason: string;
}
export interface ImpliedSkillResourceEntry {
    source: string;
    implied: string;
    reason: string;
}
export interface PhraseLexiconEntry {
    canonical: string;
    category: Extract<NlpResourceCategory, 'role_phrase' | 'technical_concept'>;
    variants: string[];
    reason: string;
}
export interface ParserNlpResources {
    synonyms: SynonymResourceEntry[];
    impliedSkills: ImpliedSkillResourceEntry[];
    phraseLexicon: PhraseLexiconEntry[];
}
export declare const parserNlp: import("wink-nlp").WinkMethods;
export declare const parserNlpResources: Readonly<ParserNlpResources>;
export declare function getParserNlpResources(): ParserNlpResources;
export declare function findSynonymEntry(term: string): SynonymResourceEntry | undefined;
export declare function getSynonymsForTerm(term: string): string[];
export declare function findPhraseEntry(phrase: string): PhraseLexiconEntry | undefined;
export declare function getImpliedSkillsForTerm(term: string): ImpliedSkillResourceEntry[];
