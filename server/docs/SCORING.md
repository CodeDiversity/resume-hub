# Scoring Algorithm Documentation

This document describes the multi-factor scoring system used to evaluate how well a user's resume matches a job description.

## Overview

The scoring algorithm computes a weighted match score for each keyword found in a job description. The system considers:
- The source of the skill (work history, projects, skills section, etc.)
- The proficiency level claimed by the user
- The type of match found (exact, expanded, phrase, implied)

## Weighted Score Formula

The core formula for computing a keyword's match score is:

```
weightedScore = profileInfo.maxScore * MATCH_TYPE_WEIGHTS[matchType]
```

Where:
- `profileInfo.maxScore` is the highest score from the user's profile for that keyword (based on source and proficiency)
- `MATCH_TYPE_WEIGHTS[matchType]` is the weight based on how the keyword was matched

This formula is implemented in `parser-engine.service.ts` line 457.

## Source Weights

Source weights define the authority of each resume section as evidence for a skill. Higher weights indicate more reliable evidence.

| Source       | Weight | Rationale                                              |
|--------------|--------|--------------------------------------------------------|
| WorkHistory  | 1.0    | Most authoritative - actual job experience           |
| Project      | 0.8    | Strong evidence - practical application               |
| Skill        | 0.5    | Self-reported - less verification                     |
| Education    | 0.3    | Background knowledge - may not indicate practical use |
| Training     | 0.3    | Supplementary - completed courses/certifications      |

Defined in `parser-engine.service.ts` lines 42-48:

```typescript
const SOURCE_WEIGHTS = {
  WorkHistory: 1.0,
  Project: 0.8,
  Skill: 0.5,
  Education: 0.3,
  Training: 0.3,
};
```

## Proficiency Factors

Proficiency factors scale the score based on the claimed skill level. Higher proficiency = higher confidence.

| Proficiency  | Factor | Rationale                                           |
|--------------|--------|-----------------------------------------------------|
| EXPERT       | 1.0    | Highest confidence in skill mastery                |
| ADVANCED     | 0.8    | Strong proficiency - near expert level             |
| INTERMEDIATE | 0.6    | Moderate proficiency - comfortable working         |
| BEGINNER     | 0.4    | Entry level - familiar but not proficient          |

Defined in `parser-engine.service.ts` lines 50-55:

```typescript
const PROFICIENCY_FACTORS = {
  [Proficiency.EXPERT]: 1.0,
  [Proficiency.ADVANCED]: 0.8,
  [Proficiency.INTERMEDIATE]: 0.6,
  [Proficiency.BEGINNER]: 0.4,
};
```

## Match Type Weights

Match type weights determine how much credit a keyword match receives based on the quality of the match.

| Match Type     | Weight | Description                                                      |
|----------------|--------|------------------------------------------------------------------|
| exact          | 1.00   | Keyword appears exactly as specified                            |
| expanded       | 0.85   | Match via synonyms or related terms                             |
| phrase_exact   | 0.75   | Concept match within a phrase (exact)                           |
| phrase_partial | 0.50   | Concept match within a phrase (partial)                        |
| implied        | 0.00   | Advisory recommendation only - no direct match                 |

Defined in `parser-engine.service.ts` lines 99-105:

```typescript
const MATCH_TYPE_WEIGHTS: Record<MatchType, number> = {
  exact: 1,
  expanded: 0.85,
  phrase_exact: 0.75,
  phrase_partial: 0.5,
  implied: 0,
};
```

The match type priority (used for ranking when multiple matches exist) is defined at lines 91-97.

## Gap Analysis

Gap analysis identifies keywords from the job description that are missing or under-represented in the user's resume.

### Gap Types

| Gap Type             | Description                                                                 |
|----------------------|-----------------------------------------------------------------------------|
| direct_missing       | Keyword not found in resume at all                                          |
| phrase_gap           | Related concept found but not the exact keyword                             |
| implied_recommendation | Advisory recommendation - skill commonly used with matched skills         |

Implementation in `parser-engine.service.ts` lines 437 and 414.

### Priority Scoring

Missing keywords are prioritized based on:
- **gapSeverity**: How critical the missing skill is to the job
- **scoreImpact**: How much the missing skill affects the overall match score
- **actionability**: How easy it is to add the skill to the resume
- **frequency**: How often the skill appears in the job description

The priority scoring function is implemented in the `computeRecommendationPriority` method.

## Evidence Priority

When a keyword exists in multiple places in a user's profile, the system prioritizes evidence sources to determine the best match score.

**Evidence Priority Order** (lines 388-404):

1. **Phrase Evidence (non-Skill provenance)** - Highest priority
   - Keywords found in work history or project descriptions
   - Indicates practical, real-world application

2. **Taxonomy Evidence** - Fallback from phrase evidence
   - Keywords explicitly listed in the skills section
   - Standard keyword matching from taxonomy.json

3. **Phrase Evidence (Skill provenance)** - Final fallback
   - Keywords only found in the skills section
   - Lower confidence but still valid

This logic ensures that skills demonstrated through work experience are weighted higher than self-reported skills.

## Example Calculations

### Example 1: Exact Match with Work History

**Job keyword:** "TypeScript"
**User profile:** TypeScript listed in WorkHistory with EXPERT proficiency

```
profileInfo.maxScore = SOURCE_WEIGHTS.WorkHistory * PROFICIENCY_FACTORS.EXPERT
                    = 1.0 * 1.0
                    = 1.0

matchType = "exact"
MATCH_TYPE_WEIGHTS.exact = 1.0

weightedScore = 1.0 * 1.0 = 1.0
```

### Example 2: Expanded Match with Project

**Job keyword:** "React"
**User profile:** "React.js" listed in Project with ADVANCED proficiency

```
profileInfo.maxScore = SOURCE_WEIGHTS.Project * PROFICIENCY_FACTORS.ADVANCED
                    = 0.8 * 0.8
                    = 0.64

matchType = "expanded"  (React matches React.js via synonym)
MATCH_TYPE_WEIGHTS.expanded = 0.85

weightedScore = 0.64 * 0.85 = 0.544
```

### Example 3: Phrase Partial Match with Self-Reported Skill

**Job keyword:** "API Design"
**User profile:** "REST API" in Skill section with INTERMEDIATE proficiency

```
profileInfo.maxScore = SOURCE_WEIGHTS.Skill * PROFICIENCY_FACTORS.INTERMEDIATE
                    = 0.5 * 0.6
                    = 0.30

matchType = "phrase_partial"
MATCH_TYPE_WEIGHTS.phrase_partial = 0.5

weightedScore = 0.30 * 0.5 = 0.15
```

### Example 4: Missing Keyword (Gap)

**Job keyword:** "Kubernetes"
**User profile:** Not present

- Gap type: "direct_missing"
- Priority score computed based on frequency in job description and category
- Added to missing keywords list with recommendations

## Related Files

- **Parser Engine**: `server/src/parser/parser-engine.service.ts`
- **Types**: `server/src/parser/types.ts`
- **Taxonomy Data**: `server/src/parser/data/taxonomy.json`
- **NLP Resources**: `server/src/parser/nlp-resources.ts`
