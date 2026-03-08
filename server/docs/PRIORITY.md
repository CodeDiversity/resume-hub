# Priority Algorithm Documentation

## Overview

The priority algorithm is used by the resume parser to rank gap recommendations based on their severity, impact, actionability, and frequency. This helps job seekers focus on the most impactful improvements to their resumes.

## Priority Formula

```
priorityScore = gapSeverity + scoreImpact + actionability + frequency
```

The total priority score ranges from **0 to 95**, with higher scores indicating more important recommendations.

## Factor Breakdown

### 1. gapSeverity (0-40 points)

Measures how critical the gap is based on its type:

| Gap Type | Points | Description |
|----------|--------|-------------|
| `direct_missing` | 40 | Critical missing keyword directly relevant to the job |
| `phrase_gap` | 25 | Partial match where a key phrase is missing |
| `implied_recommendation` | 0 | General recommendation based on best practices |

### 2. scoreImpact (15-30 points)

Measures how much adding this keyword could impact the ATS score:

| Keyword Priority | Points | Description |
|------------------|--------|-------------|
| Priority keyword | 30 | Keywords identified as high-impact for the job |
| Non-priority keyword | 15 | Standard keywords |

### 3. actionability (0-20 points)

Measures how easily the candidate can address the gap:

| Suggestion Category | Points | Description |
|---------------------|--------|-------------|
| `EXISTING_SKILL` | 20 | Candidate already has this skill elsewhere in resume |
| `EXISTING_BULLET` | 15 | Skill appears in an existing bullet point |
| `CONTENT_GAP` | 5 | New content needs to be added |
| Other / None | 0 | No clear action path |

### 4. frequency (0-10 points)

Rewards repeated appearance of priority keywords:

| Frequency | Points | Description |
|-----------|--------|-------------|
| Priority keyword | 10 | Keyword appears multiple times in job description |
| Non-priority | 0 | Keyword appears once or not at all |

## Priority Score Ranges

| Priority Level | Score Range | Action |
|----------------|-------------|--------|
| **High** | 40-95 | Address immediately |
| **Medium** | 25-39 | Address soon |
| **Low** | 0-24 | Consider later |

## Code Reference

The algorithm is implemented in `server/src/parser/parser-engine.service.ts` at line 1160:

```typescript
computeRecommendationPriority(missing: MissingKeyword, suggestion?: Suggestion): PriorityScoreResult {
  // Factor 1: gapSeverity based on gapType
  let gapSeverity: number;
  switch (missing.gapType) {
    case 'direct_missing':
      gapSeverity = 40;
      break;
    case 'phrase_gap':
      gapSeverity = 25;
      break;
    case 'implied_recommendation':
      gapSeverity = 0;
      break;
    default:
      gapSeverity = 40;
  }

  // Factor 2: scoreImpact based on isPriority
  const scoreImpact = missing.isPriority ? 30 : 15;

  // Factor 3: actionability based on suggestion category or gapType
  let actionability: number;
  if (missing.gapType === 'implied_recommendation') {
    actionability = 0;
  } else if (suggestion) {
    switch (suggestion.category) {
      case SuggestionCategory.EXISTING_SKILL:
        actionability = 20;
        break;
      case SuggestionCategory.EXISTING_BULLET:
        actionability = 15;
        break;
      case SuggestionCategory.CONTENT_GAP:
        actionability = 5;
        break;
      default:
        actionability = 0;
    }
  } else {
    actionability = 0;
  }

  // Factor 4: frequency based on isPriority
  const frequency = missing.isPriority ? 10 : 0;

  // Total priorityScore is the sum of all factors
  const priorityScore = gapSeverity + scoreImpact + actionability + frequency;

  return {
    priorityScore,
    priorityFactors: {
      gapSeverity,
      scoreImpact,
      actionability,
      frequency,
    },
  };
}
```

## Example Priority Calculations

### Example 1: High Priority

- Gap Type: `direct_missing` (40 pts)
- Keyword: Priority keyword (30 pts)
- Suggestion Category: `EXISTING_SKILL` (20 pts)
- Frequency: Priority keyword (10 pts)

**Total: 40 + 30 + 20 + 10 = 100** (capped at 95)

### Example 2: High Priority (Realistic)

- Gap Type: `direct_missing` (40 pts)
- Keyword: Priority keyword (30 pts)
- Suggestion Category: `EXISTING_BULLET` (15 pts)
- Frequency: Priority keyword (10 pts)

**Total: 40 + 30 + 15 + 10 = 95** (High Priority)

### Example 3: Medium Priority

- Gap Type: `phrase_gap` (25 pts)
- Keyword: Non-priority keyword (15 pts)
- Suggestion Category: `CONTENT_GAP` (5 pts)
- Frequency: Non-priority (0 pts)

**Total: 25 + 15 + 5 + 0 = 45** (Medium Priority)

### Example 4: Low Priority

- Gap Type: `implied_recommendation` (0 pts)
- Keyword: Non-priority keyword (15 pts)
- Suggestion: None (0 pts)
- Frequency: Non-priority (0 pts)

**Total: 0 + 15 + 0 + 0 = 15** (Low Priority)

## Related Files

- **Implementation**: `server/src/parser/parser-engine.service.ts` (line 1160)
- **Tests**: `server/src/parser/__tests__/recommendation-priority.spec.ts`
- **Types**: `server/src/parser/types/missing-keyword.type.ts`
