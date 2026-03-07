import winkNLP from 'wink-nlp';
import model from 'wink-eng-lite-web-model';
import synonymsData from './data/synonyms.json';
import impliedSkillsData from './data/implied-skills.json';
import phraseLexiconData from './data/phrase-lexicon.json';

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

const normalize = (value: string): string => value.trim().toLowerCase();

const cloneSynonyms = (): SynonymResourceEntry[] =>
  (synonymsData as SynonymResourceEntry[]).map((entry) => ({
    ...entry,
    synonyms: [...entry.synonyms],
  }));

const cloneImpliedSkills = (): ImpliedSkillResourceEntry[] =>
  (impliedSkillsData as ImpliedSkillResourceEntry[]).map((entry) => ({ ...entry }));

const clonePhraseLexicon = (): PhraseLexiconEntry[] =>
  (phraseLexiconData as PhraseLexiconEntry[]).map((entry) => ({
    ...entry,
    variants: [...entry.variants],
  }));

const resources: ParserNlpResources = {
  synonyms: cloneSynonyms(),
  impliedSkills: cloneImpliedSkills(),
  phraseLexicon: clonePhraseLexicon(),
};

const synonymIndex = new Map<string, SynonymResourceEntry>();
for (const entry of resources.synonyms) {
  synonymIndex.set(normalize(entry.canonical), entry);
  for (const synonym of entry.synonyms) {
    synonymIndex.set(normalize(synonym), entry);
  }
}

const impliedSkillsIndex = new Map<string, ImpliedSkillResourceEntry[]>();
for (const edge of resources.impliedSkills) {
  const key = normalize(edge.source);
  const existing = impliedSkillsIndex.get(key) ?? [];
  existing.push(edge);
  impliedSkillsIndex.set(key, existing);
}

const phraseIndex = new Map<string, PhraseLexiconEntry>();
for (const entry of resources.phraseLexicon) {
  phraseIndex.set(normalize(entry.canonical), entry);
  for (const variant of entry.variants) {
    phraseIndex.set(normalize(variant), entry);
  }
}

export const parserNlp = winkNLP(model);
export const parserNlpResources = Object.freeze(resources);

export function getParserNlpResources(): ParserNlpResources {
  return {
    synonyms: cloneSynonyms(),
    impliedSkills: cloneImpliedSkills(),
    phraseLexicon: clonePhraseLexicon(),
  };
}

export function findSynonymEntry(term: string): SynonymResourceEntry | undefined {
  return synonymIndex.get(normalize(term));
}

export function getSynonymsForTerm(term: string): string[] {
  const entry = findSynonymEntry(term);
  if (!entry) {
    return [];
  }

  return [entry.canonical, ...entry.synonyms].filter(
    (candidate, index, values) => values.findIndex((value) => normalize(value) === normalize(candidate)) === index,
  );
}

export function findPhraseEntry(phrase: string): PhraseLexiconEntry | undefined {
  return phraseIndex.get(normalize(phrase));
}

export function getImpliedSkillsForTerm(term: string): ImpliedSkillResourceEntry[] {
  return (impliedSkillsIndex.get(normalize(term)) ?? []).map((entry) => ({ ...entry }));
}
