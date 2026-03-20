"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.parserNlpResources = exports.parserNlp = void 0;
exports.getParserNlpResources = getParserNlpResources;
exports.findSynonymEntry = findSynonymEntry;
exports.getSynonymsForTerm = getSynonymsForTerm;
exports.findPhraseEntry = findPhraseEntry;
exports.getImpliedSkillsForTerm = getImpliedSkillsForTerm;
const wink_nlp_1 = __importDefault(require("wink-nlp"));
const wink_eng_lite_web_model_1 = __importDefault(require("wink-eng-lite-web-model"));
const synonyms_json_1 = __importDefault(require("./data/synonyms.json"));
const implied_skills_json_1 = __importDefault(require("./data/implied-skills.json"));
const phrase_lexicon_json_1 = __importDefault(require("./data/phrase-lexicon.json"));
const normalize = (value) => value.trim().toLowerCase();
const cloneSynonyms = () => synonyms_json_1.default.map((entry) => ({
    ...entry,
    synonyms: [...entry.synonyms],
}));
const cloneImpliedSkills = () => implied_skills_json_1.default.map((entry) => ({ ...entry }));
const clonePhraseLexicon = () => phrase_lexicon_json_1.default.map((entry) => ({
    ...entry,
    variants: [...entry.variants],
}));
const resources = {
    synonyms: cloneSynonyms(),
    impliedSkills: cloneImpliedSkills(),
    phraseLexicon: clonePhraseLexicon(),
};
const synonymIndex = new Map();
for (const entry of resources.synonyms) {
    synonymIndex.set(normalize(entry.canonical), entry);
    for (const synonym of entry.synonyms) {
        synonymIndex.set(normalize(synonym), entry);
    }
}
const impliedSkillsIndex = new Map();
for (const edge of resources.impliedSkills) {
    const key = normalize(edge.source);
    const existing = impliedSkillsIndex.get(key) ?? [];
    existing.push(edge);
    impliedSkillsIndex.set(key, existing);
}
const phraseIndex = new Map();
for (const entry of resources.phraseLexicon) {
    phraseIndex.set(normalize(entry.canonical), entry);
    for (const variant of entry.variants) {
        phraseIndex.set(normalize(variant), entry);
    }
}
exports.parserNlp = (0, wink_nlp_1.default)(wink_eng_lite_web_model_1.default);
exports.parserNlpResources = Object.freeze(resources);
function getParserNlpResources() {
    return {
        synonyms: cloneSynonyms(),
        impliedSkills: cloneImpliedSkills(),
        phraseLexicon: clonePhraseLexicon(),
    };
}
function findSynonymEntry(term) {
    return synonymIndex.get(normalize(term));
}
function getSynonymsForTerm(term) {
    const entry = findSynonymEntry(term);
    if (!entry) {
        return [];
    }
    return [entry.canonical, ...entry.synonyms].filter((candidate, index, values) => values.findIndex((value) => normalize(value) === normalize(candidate)) === index);
}
function findPhraseEntry(phrase) {
    return phraseIndex.get(normalize(phrase));
}
function getImpliedSkillsForTerm(term) {
    return (impliedSkillsIndex.get(normalize(term)) ?? []).map((entry) => ({ ...entry }));
}
//# sourceMappingURL=nlp-resources.js.map