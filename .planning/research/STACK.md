# Stack Research: One-Paste Job Import

**Domain:** Job Description Parsing, Structured Field Extraction, Keyword/Skill Extraction
**Researched:** 2026-03-17
**Confidence:** HIGH

## Executive Summary

**No new npm packages are required for the MVP.** The existing infrastructure (wink-nlp 2.4.0 + wink-eng-lite-web-model + custom NLP resources) can handle all required parsing tasks:

- Regex patterns for structured fields (salary formats, location patterns)
- wink-nlp's built-in Named Entity Recognition (NER) for company, location, person detection
- Existing parser engine's `extractKeywords()` method for skill extraction
- Custom NLP resources (synonyms, implied skills, phrase lexicon) already cover tech domain

## Recommended Stack

### Core Technologies (Already Installed)

| Technology | Version | Purpose | Why Installed |
|------------|---------|---------|---------------|
| wink-nlp | 2.4.0 | NLP pipeline with tokenization, NER, sentence detection | Already in project |
| wink-eng-lite-web-model | 1.8.1 | English language model for wink-nlp | Already in project |
| Custom NLP resources | — | Synonyms, implied skills, phrase lexicon for tech skills | Already implemented |

### No New Packages Required

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| NLP Library | wink-nlp (existing) | compromise | Redundant; adds bundle size for no benefit |
| Skill Extraction | extractKeywords() (existing) | skill-extractor | skill-extractor v0.0.28 is abandoned; existing method works |
| Keyword Extraction | keyword-extractor | keyword-extractor v0.0.28 | Outdated; regex + wink-nlp sufficient |
| Stopword Removal | (not needed initially) | stopword v3.1.5 | Add only if keyword noise becomes problematic |

### Optional Enhancement (Only If Needed)

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| stopword | 3.1.5 | Remove common words for cleaner keyword extraction | Only if keyword extraction produces too much noise |

## Structured Field Extraction Strategy

### Fields to Extract

| Field | Method | Expected Confidence |
|-------|--------|---------------------|
| Company name | wink-nlp NER (organization entity) + heuristic patterns | Medium |
| Job title | Regex patterns for title formats + wink-nlp POS tagging | Medium-High |
| Location | Regex for location patterns + wink-nlp NER (location entity) | Medium |
| Salary | Regex for common salary formats | High (when present) |
| Skills/Keywords | Existing `extractKeywords()` method | High |

### Regex Patterns for Structured Fields

```typescript
// Salary patterns - captures common formats
const salaryPatterns = [
  /\$[\d,]+k?\s*-\s*\$[\d,]+k?/gi,           // $80k - $120k
  /\$[\d,]+(?:\s*-\s*\$[\d,]+)?/gi,          // $80,000 or $80,000 - $120,000
  /[\d,]+(?:\s*-\s*[\d,]+)?\s*(?:k|kk)?/gi,  // 80k or 80k-120k
  /(?:salary|compensation|range)[:\s]*\$[\d,]+/gi
];

// Location patterns
const locationPatterns = [
  /(?:in|at|located\s+(?:in|at))\s+([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*)/g,
  /(?:remote|hybrid|on-site|onsite|fully\s+remote)/gi
];

// Job title patterns
const titlePatterns = [
  /(senior|junior|lead|principal|staff|entry(?:\s*level)?)\s+(?:\w+\s+){0,3}\w+/gi,
  /(?:\w+\s+){0,3}(?:engineer|developer|manager|analyst|designer|specialist|architect)/gi
];
```

### wink-nlp Integration for NER

```typescript
import winkNLP from 'wink-nlp';
import model from 'wink-eng-lite-web-model';

const nlp = winkNLP(model);

// Extract entities
const doc = nlp.readDoc(jobDescription);

// Organization (company)
doc.entities().filter(its.type === 'organization').out(its.value);

// Location
doc.entities().filter(its.type === 'location').out(its.value);

// Person (for hiring manager)
doc.entities().filter(its.type === 'person').out(its.value);
```

## Integration with Existing Parser Engine

### Existing Methods (Already Available)

```typescript
// parser.service.ts already has:
extractKeywords(text: string): KeywordMatch[]
extractResponsibilities(text: string): string[]
analyzeJobDescription(jobDescription: string, profile: UserProfile, library?: BulletLibrary): KeywordAnalysis
```

### New Methods Needed

```typescript
// Suggested additions to parser.service.ts
interface StructuredFields {
  company?: string;
  title?: string;
  location?: string;
  salary?: string;
  confidence: {
    company: 'high' | 'medium' | 'low';
    title: 'high' | 'medium' | 'low';
    location: 'high' | 'medium' | 'low';
    salary: 'high' | 'medium' | 'low';
  };
}

extractStructuredFields(text: string): StructuredFields;
```

### Integration with Existing NLP Resources

The project already has:
- **Synonyms** — Map variations to canonical skill names
- **Implied Skills** — Extract skills from context (e.g., "AWS" implies cloud infrastructure)
- **Phrase Lexicon** — Match role phrases and technical concepts

These can be reused for job description analysis without modification.

## AI Enhancement Path

When AI is enabled (existing `AI_ENABLED` flag):

1. **Current infrastructure:** Ollama integration exists for bullet rewrites
2. **For Job Import:** Could extend to extract structured fields via LLM prompt
3. **No new packages needed:** Reuse existing Ollama client

```typescript
// Example: AI-enhanced extraction (behind feature flag)
async function extractWithAI(jobDescription: string): Promise<StructuredFields> {
  // Use existing Ollama client
  const response = await this.ollamaClient.generate({
    model: 'llama3',
    prompt: `Extract company, title, location, salary from this job description: ${jobDescription}`
  });
  // Parse response into StructuredFields
}
```

## Installation

**No new packages required for MVP.**

If stopword is later needed (only if keyword extraction proves too noisy):

```bash
cd server && npm install stopword@3.1.5
```

## Version Compatibility

| Package | Current | Latest | Status |
|---------|---------|--------|--------|
| wink-nlp | 2.4.0 | 2.4.x | Current |
| wink-eng-lite-web-model | 1.8.1 | 1.8.x | Current |
| Node.js | 22.x | 22.x+ | Compatible |
| NestJS | 11.x | 11.x | Compatible |

## What NOT to Add

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| compromise | Redundant with wink-nlp | wink-nlp (existing) |
| skill-extractor | Abandoned (v0.0.28), no NER | extractKeywords() (existing) |
| keyword-extractor | Outdated, limited | Regex + wink-nlp |
| New NLP models | Bundle size, complexity | wink-eng-lite-web-model (existing) |

## Sources

- [wink-nlp Documentation](https://winkjs.org/wink-nlp/) — NER capabilities confirmed via web fetch
- [npm: wink-nlp](https://www.npmjs.com/package/wink-nlp) — v2.4.0 verified
- [npm: stopword](https://www.npmjs.com/package/stopword) — v3.1.5 available (optional)
- [Existing parser infrastructure](/server/src/parser/) — wink-nlp + custom resources already integrated

---

*Stack research for: One-Paste Job Import (Feature 93)*
*Researched: 2026-03-17*
