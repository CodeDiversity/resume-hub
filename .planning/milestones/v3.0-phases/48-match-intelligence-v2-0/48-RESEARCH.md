# Phase 48: Match Intelligence v2.0 - Research

**Researched:** 2026-03-06
**Domain:** Explainable lexical NLP for resume-to-job matching in a NestJS application
**Confidence:** MEDIUM

## User Constraints

### Match reasoning and explanation
- Keep the existing high-level gauge and summary, but add a dedicated breakdown section below it for deeper reasoning.
- Show item-level reasoning inline rather than hiding it entirely in hover-only interactions.
- Separate direct missing terms, phrase gaps, and implied-skill recommendations so users can tell apart hard evidence from inferred guidance.
- Expose a visible explanation of why the score landed where it did, but stop short of a raw debug-style dump of exact internals.

### Synonym and phrase matching behavior
- Synonym handling should use moderate expansion, broader than strict alias-only matching but still constrained enough to stay believable.
- Phrase matching should focus on recognized role phrases, tool phrases, and common technical concepts rather than any repeated multi-word span.
- Full phrase matches should count more strongly than partial overlaps.
- Partial phrase overlap should be shown as weaker evidence, not treated as a full match and not discarded as if nothing matched.
- Exact matches should receive full score credit; synonym-expanded or phrase-expanded matches should receive slightly discounted credit.

### Implied skill recommendations
- Implied-skill inference should use moderate breadth, allowing reasonable related-skill recommendations without becoming speculative.
- Implied skills must appear in a separate recommendation group rather than being mixed into direct missing gaps.
- Each implied skill should explain the relationship that caused the inference, for example showing which JD term implied the recommendation.
- Implied skills are advisory only and must not directly increase the numeric match score.

### Claude's Discretion
- Exact copy, layout density, and visual treatment inside the breakdown section.
- The precise thresholds or heuristics used to separate strong phrase matches from partial evidence.
- The exact rule set or data source used to support moderate synonym and implied-skill expansion, as long as it remains explainable.

## Deferred Ideas

None - discussion stayed within phase scope.

## Summary

Use a hybrid, fully explainable pipeline. Keep the existing deterministic canonical-term matcher as the scoring backbone, and add a lightweight NLP normalization layer in front of it for tokenization, lemmatization, and phrase/entity extraction. This phase does not need embeddings, semantic retrieval, or LLM reasoning to meet the stated requirements; those approaches would make numeric scoring harder to justify and harder to explain. That is an inference from the phase constraints and the current architecture, not a direct claim from vendor docs.

The established pattern for this kind of product feature is not "freeform NLP over arbitrary text." It is "curated lexicon + linguistic normalization + typed evidence buckets." In this repo, that means: keep `taxonomy.json` as the canonical ontology, add a versioned synonym graph and implied-skill graph, use `wink-nlp` to normalize and detect phrases, and return a richer analysis payload with explicit evidence types like `exact`, `alias`, `synonym`, `phrase_exact`, `phrase_partial`, and `implied`.

**Primary recommendation:** Extend the current parser into a three-stage pipeline: `normalize -> canonicalize -> score/explain`, using `wink-nlp` for normalization only and keeping final matching/scoring rules fully local and deterministic.

## Standard Stack

### Core

- **Keep the existing canonical taxonomy as the system of record.** Continue using [`server/src/parser/data/taxonomy.json`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/parser/data/taxonomy.json) for canonical IDs and alias seeds, then add two adjacent versioned data files:
  - `synonyms.json`: curated canonical-to-canonical or alias-to-canonical expansion edges
  - `implied-skills.json`: curated implication edges with rationale labels like `"Next.js" -> "React" ("framework builds on React")`
  - **Confidence:** HIGH

- **Use `wink-nlp@2.4.x` with `wink-eng-lite-web-model@1.8.x` for NLP primitives.** Official docs expose token accessors like `its.lemma`, `its.pos`, and `its.value`, and support custom entities via `learnCustomEntities()`. That is the right level of abstraction for this phase: normalization and phrase extraction without opaque scoring logic.
  - Docs: https://winkjs.org/wink-nlp/
  - Docs: https://winkjs.org/wink-nlp/its-as-helper.html
  - Docs: https://winkjs.org/wink-nlp/learn-custom-entities.html
  - Package metadata: `wink-eng-lite-web-model` declares `node >=16.0.0`
  - **Confidence:** MEDIUM
  - Note: project runtime is Node `22.21.0`; smoke-test package install and parser boot before committing to it.

- **Keep scoring and transparency logic inside the parser service.** `wink-nlp` should not decide score credit. The service should emit a typed evidence model and calculate numeric score from that model. This preserves explainability and matches the current Nest service boundary at [`server/src/parser/parser.service.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/parser/parser.service.ts).
  - **Confidence:** HIGH

### API / Contract

- **Evolve `/jobs/:id/analysis` additively.** Preserve existing `score`, `summary`, `matched`, `missing`, and `suggestions`, but add a new breakdown structure instead of replacing current fields. The client already has a stable entry point at [`client/src/features/jobs/jobsApi.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/jobs/jobsApi.ts).
  - Recommended additions:
  - `breakdown.groups[]`
  - `breakdown.scoreFactors[]`
  - `matched[].matchType`
  - `missing[].gapType`
  - `suggestions[].rationale`
  - **Confidence:** HIGH

### Data Shape

- **Represent evidence explicitly.** Use one normalized internal record per JD requirement or phrase, with fields like:
  - `canonicalId`
  - `displayText`
  - `evidenceType: exact | alias | synonym | phrase_exact | phrase_partial | implied`
  - `weight`
  - `matchedTerms[]`
  - `provenance[]`
  - `rationale`
  - **Confidence:** HIGH

## Architecture Patterns

### 1. Normalize -> Canonicalize -> Score

- **Normalize text first.** Parse both JD text and resume/profile text into normalized tokens using lowercase, lemma, and punctuation-safe token boundaries from `wink-nlp`.
- **Canonicalize second.** Resolve exact aliases first, then curated synonym edges, then phrase lexicon matches, then implied-skill edges.
- **Score last.** Compute score credit only after the winning evidence path is known, so you can explain why a term matched and prevent double counting.
- **Confidence:** HIGH

### 2. Lexicon-First Phrase Detection

- **Use custom entities for known multi-word phrases.** Build entity patterns for roles, tools, and technical concepts such as `software engineer`, `machine learning`, `react native`, `rest api`, `customer success`, and `design system`.
- **Do not extract arbitrary top-N n-grams from raw text and treat them as requirements.** That creates noisy phrases and weak explanations. Extract only phrases present in a maintained lexicon or phrase ruleset.
- **Confidence:** HIGH

### 3. Discounted Expansion Credits

- **Use a single best-match credit per canonical concept.** Recommended default weights:
  - `exact` or known alias: `1.0`
  - curated synonym or exact phrase expansion: `0.85`
  - partial phrase overlap: `0.45` to `0.6`
  - implied skill: `0.0` toward numeric score
- **Never stack exact + synonym + phrase credit for the same canonical concept.**
- **Confidence:** MEDIUM
- These weight bands are implementation guidance inferred from the phase requirements, not an official standard.

### 4. Separate Evidence Buckets in the API

- **Return distinct groups for:**
  - direct matched evidence
  - direct missing evidence
  - phrase partials
  - implied recommendations
- This matches the phase requirement that users can distinguish hard evidence from advisory inference.
- **Confidence:** HIGH

### 5. Curated Graphs Over Open-World Semantics

- **Model synonym and implication expansion as local graphs, not as generic semantic similarity.** Keep the graph small, reviewable, and testable. Example:
  - `Next.js -> React`
  - `TypeScript -> JavaScript`
  - `CI/CD -> Jenkins`
- **Confidence:** HIGH

## Don't Hand-Roll

- **Do not hand-roll tokenization, lemmatization, or phrase span detection.** `wink-nlp` already exposes token, sentence, and custom-entity APIs for exactly this job.
  - https://winkjs.org/wink-nlp/
  - https://winkjs.org/wink-nlp/its-as-helper.html
  - https://winkjs.org/wink-nlp/learn-custom-entities.html
  - **Confidence:** HIGH

- **Do not use `natural` WordNet as the production synonym source for scoring.** The official docs label the WordNet integration as "still experimental," which is too weak for trusted scoring and user-facing rationale.
  - https://naturalnode.github.io/natural/wordnet.html
  - **Confidence:** HIGH

- **Do not hand-roll edit-distance or approximate-string algorithms if you later need them.** Use a library implementation. `natural` already exposes Jaro-Winkler, Levenshtein, Dice coefficient, and related distances.
  - https://naturalnode.github.io/natural/string_distance.html
  - **Confidence:** HIGH

- **Do not use Fuse.js as the core backend matching engine for this phase.** Its official docs position it as a fuzzy-search library with score/threshold tuning for approximate search, not a phrase-aware, explainable lexical-matching engine. It is suitable for UI search, not for canonical resume-job scoring.
  - https://www.fusejs.io/
  - https://www.fusejs.io/api/options.html
  - **Confidence:** HIGH

- **Do not hand-roll an unbounded synonym miner from the public internet or WordNet-like corpora.** Keep synonym and implied-skill expansions curated and reviewable; otherwise you will create false positives that are impossible to explain cleanly.
  - **Confidence:** MEDIUM
  - This is a product/architecture recommendation derived from trust requirements and the current deterministic design.

## Common Pitfalls

- **Double counting the same concept through multiple evidence paths.** Example: `React Native` can trigger `React`, `Native`, and the full phrase. Pick one winning explanation and suppress the rest for score purposes.
  - **Confidence:** HIGH

- **Phrase boundary bugs with punctuation-heavy terms.** `.NET`, `Node.js`, `C++`, and `CI/CD` break simplistic word-boundary regexes. This repo already has special-case boundary logic; replacing it with weaker regexes would regress accuracy.
  - **Confidence:** HIGH

- **Over-expanding synonyms.** Broad lexical resources produce believable-looking but wrong matches. Keep synonym expansion moderate and domain-specific.
  - **Confidence:** HIGH

- **Letting implied skills affect numeric score.** That violates the phase constraint and undermines user trust. Implied skills should stay advisory and visibly separate.
  - **Confidence:** HIGH

- **Treating any repeated multi-word span as a phrase requirement.** Resume/job text is full of boilerplate like `cross functional team` or `fast paced environment`. Phrase extraction must stay lexicon-first.
  - **Confidence:** HIGH

- **Node/runtime compatibility assumptions.** `wink-eng-lite-web-model` officially declares `node >=16`, while some wink docs still mention Node 16/18. Because this repo runs on Node 22, validate install, startup, and tests before full adoption.
  - https://winkjs.org/wink-nlp/
  - **Confidence:** MEDIUM

- **UI evidence collapse.** If partial phrase overlap, direct misses, and implied skills all render as generic "missing," the backend improvement will not be visible to users. The new payload needs a dedicated breakdown section, not just more chips in the current comparison.
  - **Confidence:** HIGH

- **Contract drift between server and client types.** This repo keeps local client-side analysis types in [`client/src/features/jobs/jobsApi.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/features/jobs/jobsApi.ts) and server-side types in [`server/src/parser/types.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/parser/types.ts). Additive API changes must be mirrored in both places and covered by tests.
  - **Confidence:** HIGH

## Code Examples

### Example 1: Initialize `wink-nlp` Once in the Parser Service

```ts
import winkNLP from "wink-nlp";
import model from "wink-eng-lite-web-model";

const nlp = winkNLP(model);
const its = nlp.its;
const as = nlp.as;

const PHRASE_PATTERNS = [
  { name: "SOFTWARE_ENGINEER", patterns: ["software engineer"] },
  { name: "MACHINE_LEARNING", patterns: ["machine learning"] },
  { name: "REACT_NATIVE", patterns: ["react native"] },
  { name: "REST_API", patterns: ["rest api", "restful api"] },
];

nlp.learnCustomEntities(PHRASE_PATTERNS);
```

Use one shared initialized instance in [`server/src/parser/parser.service.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/parser/parser.service.ts), not one instance per request.

### Example 2: Normalize Text Into Canonical Candidates

```ts
type NormalizedToken = {
  value: string;
  lemma: string;
  pos: string;
};

function normalizeText(text: string): {
  tokens: NormalizedToken[];
  phrases: string[];
} {
  const doc = nlp.readDoc(text);

  const tokens = doc.tokens().out().map((token, index) => ({
    value: doc.tokens().itemAt(index).out(its.value),
    lemma: doc.tokens().itemAt(index).out(its.lemma),
    pos: doc.tokens().itemAt(index).out(its.pos),
  }));

  const phrases = doc
    .customEntities()
    .out(its.value)
    .map((value) => value.toLowerCase());

  return { tokens, phrases };
}
```

Use lemmas for safe normalization, then map lemmas and phrase strings through local canonical dictionaries.

### Example 3: Single-Winner Scoring With Transparent Evidence

```ts
type EvidenceType =
  | "exact"
  | "alias"
  | "synonym"
  | "phrase_exact"
  | "phrase_partial"
  | "implied";

type Evidence = {
  canonicalId: string;
  evidenceType: EvidenceType;
  scoreCredit: number;
  matchedTerms: string[];
  rationale: string;
};

function chooseBestEvidence(candidates: Evidence[]): Evidence | null {
  const rank: Record<EvidenceType, number> = {
    exact: 6,
    alias: 5,
    synonym: 4,
    phrase_exact: 3,
    phrase_partial: 2,
    implied: 1,
  };

  return candidates
    .slice()
    .sort((a, b) => rank[b.evidenceType] - rank[a.evidenceType])[0] ?? null;
}
```

Build all candidate explanations, choose one winning path per canonical concept, and expose the losers only as optional debug/test data, not user-visible score factors.

### Example 4: Separate Implied Recommendations From Scoreable Gaps

```ts
type BreakdownGroup = {
  label: "matched" | "missing" | "partial" | "implied";
  items: Array<{
    canonicalId: string;
    rationale: string;
    scoreCredit: number;
  }>;
};

const impliedGroup: BreakdownGroup = {
  label: "implied",
  items: impliedEdges.map((edge) => ({
    canonicalId: edge.target,
    rationale: `${edge.source} implies ${edge.target}: ${edge.reason}`,
    scoreCredit: 0,
  })),
};
```

This gives the UI a clean dedicated section while keeping score semantics honest.

## Sources

- `wink-nlp` docs: https://winkjs.org/wink-nlp/
- `wink-nlp` helper accessors: https://winkjs.org/wink-nlp/its-as-helper.html
- `wink-nlp` custom entities: https://winkjs.org/wink-nlp/learn-custom-entities.html
- `natural` string distance docs: https://naturalnode.github.io/natural/string_distance.html
- `natural` WordNet docs: https://naturalnode.github.io/natural/wordnet.html
- Fuse.js docs: https://www.fusejs.io/
- Fuse.js options: https://www.fusejs.io/api/options.html
- Package metadata verified via `npm view` on 2026-03-06:
  - `wink-nlp@2.4.0`
  - `wink-eng-lite-web-model@1.8.1` (`node >=16.0.0`)
  - `natural@8.1.1`
  - `compromise@14.15.0`
  - `fuse.js@7.1.0`
