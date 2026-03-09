# Parser Architecture Documentation

This document explains how job descriptions flow through the Resume Hub parser system, transforming raw text into structured keyword analysis with match recommendations.

## Overview

The parser system analyzes job descriptions against user profiles to identify:
- **Matched keywords**: Skills/experience present in both JD and profile
- **Missing keywords**: Skills/experience required by JD but not in profile
- **Priority recommendations**: Ranked suggestions for addressing gaps

The system uses NLP-based keyword extraction with a taxonomy-driven approach, supporting exact matches, synonym matches, phrase matches, and implied skill recommendations.

## Data Flow Diagram

```
Job Description (string)
    │
    ▼
┌─────────────────────────────────────────────┐
│ Stage 1: Keyword Extraction                │
│ extractKeywords() [Line 271, 343]           │
│ - Tokenize with wink-nlp                   │
│ - Normalize (lowercase, lemmatize)         │
│ - Extract keyword matches                   │
└─────────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────────┐
│ Stage 2: Concept Collection                 │
│ collectJobConceptCandidates() [Line 344,   │
│                                   601]       │
│ - Map to taxonomy categories                │
│ - Find synonyms                              │
│ - Identify implied skills                    │
└─────────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────────┐
│ Stage 3: Profile Mapping                    │
│ mapProfileToKeywords() [Line 140, 367]       │
│ - Extract profile evidence                  │
│ - Score by source/proficiency                │
│ - Build keyword-to-score map                 │
└─────────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────────┐
│ Stage 4: Matching                            │
│ [Lines 370-453]                             │
│ - Compare JD keywords vs profile            │
│ - Categorize as matched/missing              │
│ - Calculate match quality                    │
└─────────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────────┐
│ Stage 5: Priority Calculation               │
│ computeRecommendationPriority()             │
│ [Line 426, 447, 467, 1160]                  │
│ - Score gap severity                         │
│ - Factor in actionability                    │
│ - Rank recommendations                       │
└─────────────────────────────────────────────┘
    │
    ▼
KeywordAnalysis (final output)
```

## Stage 1: Keyword Extraction

**Function**: `extractKeywords(text: string): KeywordMatch[]`
**Location**: `server/src/parser/parser-engine.service.ts` lines 271-330

### Process

1. **Tokenization**: Uses `wink-nlp` to tokenize input text into words and sentences
2. **Normalization**:
   - Convert to lowercase
   - Lemmatize words to base forms (e.g., "programming" -> "program")
   - Remove stopwords (common words like "the", "and")
3. **Keyword Matching**: Compare normalized tokens against:
   - Taxonomy entries
   - Synonym mappings
   - Phrase lexicon

### Code Reference

```typescript
// Line 343 in parser-engine.service.ts
const extractedKeywords = this.extractKeywords(jobDescription);
```

### Output

Returns `KeywordMatch[]` with properties:
- `keyword`: The extracted term
- `normalizedForm`: Lemmatized version
- `category`: TAXONOMY | SYNONYM | PHRASE
- `positions`: Array of positions in original text

## Stage 2: Concept Collection

**Function**: `collectJobConceptCandidates(jobDescription: string): JobConceptCandidate[]`
**Location**: `server/src/parser/parser-engine.service.ts` lines 601-658

### Process

1. **Taxonomy Mapping**: Map extracted terms to taxonomy categories (TECHNICAL, SOFT, TOOL)
2. **Synonym Expansion**: Find synonym variants for each keyword
3. **Implied Skills**: Identify skills that are commonly associated with or implied by extracted terms

### Code Reference

```typescript
// Line 344 in parser-engine.service.ts
const jobConceptCandidates = this.collectJobConceptCandidates(jobDescription);
```

### Output

Returns `JobConceptCandidate[]` with:
- `canonicalId`: Unique identifier in taxonomy
- `displayName`: Human-readable name
- `category`: Category from taxonomy
- `matchType`: EXACT | EXPANDED | PHRASE_EXACT | PHRASE_PARTIAL | IMPLIED
- `sources`: Where this concept was found (taxonomy, synonym, phrase)

## Stage 3: Profile Mapping

**Function**: `mapProfileToKeywords(profile: UserProfile): Map<string, ProfileInfo>`
**Location**: `server/src/parser/parser-engine.service.ts` lines 140-199

### Process

1. **Evidence Collection**: Extract skills from all profile sources:
   - Work History (weight: 1.0)
   - Projects (weight: 0.8)
   - Skills (weight: 0.5)
   - Education (weight: 0.3)
   - Training (weight: 0.3)

2. **Proficiency Scoring**: Apply proficiency factors:
   - EXPERT: 1.0
   - ADVANCED: 0.8
   - INTERMEDIATE: 0.6
   - BEGINNER: 0.4

3. **Score Calculation**: `maxScore = sourceWeight * proficiencyFactor`

### Code Reference

```typescript
// Line 367 in parser-engine.service.ts
const profileKeywords = this.mapProfileToKeywords(profile);
```

### Evidence Priority

The system prioritizes evidence types (lines 388-404):
1. **Phrase Evidence** (highest): Found in work history bullets or project descriptions
2. **Taxonomy Evidence**: Listed in skills section
3. **Skill Evidence** (lowest): Self-reported without context

## Stage 4: Matching

**Location**: `server/src/parser/parser-engine.service.ts` lines 370-453

### Process

1. **Comparison Loop**: For each job concept candidate:
   - Check if canonicalId exists in profile keywords map
   - Determine match quality based on matchType

2. **Match Quality Weights**:
   | Match Type | Weight | Description |
   |------------|--------|-------------|
   | exact | 1.0 | Perfect match |
   | expanded | 0.85 | Synonym match (15% discount) |
   | phrase_exact | 0.75 | Exact phrase in context |
   | phrase_partial | 0.60 | Partial phrase match |
   | implied | 0 | Advisory only (no scoring) |

3. **Gap Classification**:
   - **direct_missing**: Keyword not found in profile at all
   - **phrase_gap**: Phrase requirement not evidenced in profile
   - **implied_recommendation**: Skill implied by profile but not explicit

### Code Reference

```typescript
// Line 370 - Main matching loop begins
// Iterates through jobConceptCandidates and compares against profileKeywords

// Evidence priority handling (lines 388-404)
if (phraseEvidence) {
  // Use phrase evidence for scoring
} else if (taxonomyEvidence) {
  // Use taxonomy evidence
} else if (skillEvidence) {
  // Use skill evidence
}
```

## Stage 5: Priority Calculation

**Function**: `computeRecommendationPriority(missing: MissingKeyword, suggestion?: Suggestion): PriorityScoreResult`
**Location**: `server/src/parser/parser-engine.service.ts` line 1160

### Formula

```
priorityScore = gapSeverity + scoreImpact + actionability + frequency
```

### Priority Factors

| Factor | Values | Description |
|--------|--------|-------------|
| gapSeverity | 40 (direct_missing), 25 (phrase_gap), 0 (implied) | How critical is this gap? |
| scoreImpact | 30 (priority), 15 (non-priority) | Does keyword appear multiple times in JD? |
| actionability | 20/15/5/0 | Can user easily address this? |
| frequency | 10 (priority), 0 (non-priority) | Keyword repetition count |

### Priority Ranges

- **40-95**: High priority (direct missing, priority keywords)
- **25-39**: Medium priority (phrase gaps)
- **0-24**: Low priority (implied recommendations)

### Code Reference

```typescript
// Lines 426, 447, 467 - Called for different gap types
const priorityResult = this.computeRecommendationPriority(impliedMissing);
const priorityResult = this.computeRecommendationPriority(missingKeyword);
const matchedPriorityResult = this.computeRecommendationPriority(matchedForPriority);

// Full implementation at line 1160
computeRecommendationPriority(missing: MissingKeyword, suggestion?: Suggestion): PriorityScoreResult {
  let gapSeverity: number;
  switch (missing.gapType) {
    case 'direct_missing': gapSeverity = 40; break;
    case 'phrase_gap': gapSeverity = 25; break;
    case 'implied_recommendation': gapSeverity = 0; break;
  }

  const scoreImpact = missing.isPriority ? 30 : 15;

  let actionability: number;
  if (suggestion?.category === SuggestionCategory.EXISTING_SKILL) actionability = 20;
  else if (suggestion?.category === SuggestionCategory.EXISTING_BULLET) actionability = 15;
  else if (suggestion?.category === SuggestionCategory.CONTENT_GAP) actionability = 5;
  else actionability = 0;

  const frequency = missing.isPriority ? 10 : 0;

  const priorityScore = gapSeverity + scoreImpact + actionability + frequency;
  return { priorityScore, priorityFactors: { gapSeverity, scoreImpact, actionability, frequency } };
}
```

## Key Services

### parser-engine.service.ts

**Location**: `server/src/parser/parser-engine.service.ts`

**Responsibilities**:
- Core keyword extraction and matching logic
- All 5 analysis stages
- Priority score calculation

**Key Methods**:
| Method | Line | Purpose |
|--------|------|---------|
| `analyzeJobDescription()` | 330 | Main entry point |
| `extractKeywords()` | 271 | NLP tokenization |
| `collectJobConceptCandidates()` | 601 | Taxonomy/synonym mapping |
| `mapProfileToKeywords()` | 140 | Profile scoring |
| `computeRecommendationPriority()` | 1160 | Priority ranking |

### job-analysis-orchestrator.service.ts

**Location**: `server/src/analysis/job-analysis-orchestrator.service.ts`

**Responsibilities**:
- Coordinate data fetching (profile, job description)
- Call parser engine
- Transform results for API response

**Key Methods**:
| Method | Line | Purpose |
|--------|------|---------|
| `analyzeSavedJobDescription()` | 15 | Main entry point for saved jobs |

### parser.controller.ts

**Location**: `server/src/parser/parser.controller.ts`

**Responsibilities**:
- REST API endpoint definition
- JWT authentication
- Request/response DTOs

**Endpoint**: `POST /parser/analyze`

## Data Resources

### taxonomy.json

**Location**: `server/src/parser/data/taxonomy.json` (3703 lines)

**Purpose**: Skill taxonomy with categories

**Structure**:
```json
{
  "skills": [
    {
      "id": "tech_programming_languages",
      "displayName": "Programming Languages",
      "category": "TECHNICAL",
      "keywords": ["javascript", "typescript", "python", ...]
    },
    ...
  ]
}
```

**Categories**:
- TECHNICAL: Programming languages, frameworks, databases
- SOFT: Communication, leadership, problem-solving
- TOOL: DevOps, CI/CD, cloud platforms

### synonyms.json

**Location**: `server/src/parser/data/synonyms.json` (110 lines)

**Purpose**: Synonym mappings for keyword expansion

**Structure**:
```json
{
  "synonyms": [
    {
      "canonical": "javascript",
      "variants": ["js", "ecmascript"]
    },
    ...
  ]
}
```

### implied-skills.json

**Location**: `server/src/parser/data/implied-skills.json` (42 lines)

**Purpose**: Implied skill relationships (advisory recommendations)

**Structure**:
```json
{
  "implications": [
    {
      "from": "react",
      "implied": ["javascript", "jsx", "frontend"]
    },
    ...
  ]
}
```

### phrase-lexicon.json

**Location**: `server/src/parser/data/phrase-lexicon.json` (204 lines)

**Purpose**: Phrase-based concept matching for context-aware extraction

**Structure**:
```json
{
  "phrases": [
    {
      "phrase": "team leadership",
      "category": "SOFT",
      "keywords": ["lead", "manage", "mentor"]
    },
    ...
  ]
}
```

## API Flow

```
Client Request
     │
     ▼
parser.controller.ts (POST /parser/analyze)
     │
     ▼
job-analysis-orchestrator.service.ts (analyzeSavedJobDescription)
     │  1. Fetch saved job from database
     │  2. Fetch user profile
     │  3. Call parser engine
     │
     ▼
parser-engine.service.ts (analyzeJobDescription)
     │  1. Extract keywords from JD
     │  2. Collect concept candidates
     │  3. Map profile to keywords
     │  4. Match and score
     │  5. Calculate priorities
     │
     ▼
KeywordAnalysis (returned to client)
     │
     ▼
Client receives: matched[], missing[], suggestions[], score, summary
```

## Common Patterns

### Adding New Skills to Taxonomy

1. Add skill to `taxonomy.json` under appropriate category
2. Add synonyms to `synonyms.json` if applicable
3. Add implied skills to `implied-skills.json` if relevant
4. Tests should automatically pick up changes

### Understanding Match Quality

- **Exact matches** score full weight
- **Expanded (synonym) matches** score 85% - may indicate skill overlap
- **Phrase matches** score 60-75% - requires evidence in context
- **Implied** score 0 - advisory only, indicates growth opportunity

### Debugging Missing Recommendations

1. Check if keyword exists in `taxonomy.json`
2. Verify synonyms are defined in `synonyms.json`
3. Ensure profile has evidence in correct section
4. Check evidence priority: phrase > taxonomy > skill

## Related Documentation

- [PRIORITY.md](./PRIORITY.md) - Priority algorithm detailed documentation
