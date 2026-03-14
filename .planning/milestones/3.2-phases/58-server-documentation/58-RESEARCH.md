# Phase 58: Server Documentation - Research

**Researched:** 2026-03-07
**Domain:** Server-side parser, scoring, and analysis systems
**Confidence:** HIGH

## Summary

This phase focuses on documenting three key server-side systems in Resume Hub:

1. **Parser Architecture** - How job descriptions flow through `parser-engine.service.ts`
2. **Scoring Algorithm** - How match scores are computed using weighted matching
3. **Priority Algorithm** - How `computeRecommendationPriority` ranks recommendations

The system uses NLP-based keyword extraction with a taxonomy-driven approach to match job requirements against user profiles. Key files are well-structured and heavily tested, making documentation straightforward.

**Primary recommendation:** Document each system with clear data flow diagrams, code references, and verification points. The existing test files provide excellent reference material for understanding expected behaviors.

<phase_requirements>

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| DOCS-01 | Parser architecture — Document how job descriptions flow through the parser, key services, and data transformations | `parser-engine.service.ts` contains `analyzeJobDescription()` method (line 330) that orchestrates the full flow |
| DOCS-02 | Scoring algorithm — Document how match scores are computed (weighted scoring, keyword matching, gap analysis) | SOURCE_WEIGHTS, MATCH_TYPE_WEIGHTS, and PROFICIENCY_FACTORS defined in `parser-engine.service.ts` (lines 42-105) |
| DOCS-03 | Priority algorithm — Document how recommendation priority scores are calculated and what factors influence rankings | `computeRecommendationPriority()` method (line 1160) with gapSeverity, scoreImpact, actionability, frequency factors |

</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| wink-nlp | Latest | NLP processing for keyword extraction | Industry-standard NLP library for JavaScript |
| NestJS | Latest | Server framework | Project's backend framework |
| Zod | Latest | Schema validation | Used for analysis schema definitions |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Prisma | Latest | Database access | User profile data retrieval |
| JWT Auth | Latest | Authentication | User identity verification |

### Data Resources
| File | Purpose |
|------|---------|
| `data/taxonomy.json` | Skill taxonomy (TECHNICAL, SOFT, TOOL categories) |
| `data/synonyms.json` | Synonym mappings for keyword expansion |
| `data/implied-skills.json` | Implied skill relationships |
| `data/phrase-lexicon.json` | Phrase-based concept matching |

## Architecture Patterns

### Recommended Project Structure

```
server/src/
├── parser/
│   ├── parser-engine.service.ts    # Core analysis engine
│   ├── parser.controller.ts       # REST endpoint
│   ├── nlp-resources.ts           # NLP utilities and indexes
│   ├── types.ts                   # TypeScript interfaces
│   └── data/                      # NLP data files
│       ├── taxonomy.json
│       ├── synonyms.json
│       ├── implied-skills.json
│       └── phrase-lexicon.json
├── analysis/
│   └── job-analysis-orchestrator.service.ts  # Orchestrates analysis
└── shared/
    └── analysis.schema.ts         # Shared Zod schemas
```

### Pattern 1: Parser Data Flow

**What:** Job description flows through multiple transformation stages

**When to use:** Understanding how raw JD text becomes structured analysis

**Data Flow:**
```
Job Description (string)
    │
    ▼
extractKeywords() ─────────────► Keyword[]
    │                                │
    ▼                                ▼
collectJobConceptCandidates()  JobConceptCandidate[]
    │                                │
    ▼                                ▼
mapProfileToKeywords()         Map<canonicalId, ProfileInfo>
    │                                │
    ▼                                ▼
Match against profile           MatchedKeyword[] / MissingKeyword[]
    │                                │
    ▼                                ▼
computeRecommendationPriority() PriorityScoreResult
    │
    ▼
KeywordAnalysis (final output)
```

**Key transformation points:**
1. **Keyword Extraction** (line 343): Uses wink-nlp to tokenize and normalize
2. **Concept Collection** (line 344): Maps extracted terms to taxonomy, synonyms, implied skills
3. **Profile Mapping** (line 367): Converts user profile to keyword-scored map
4. **Matching** (lines 370-453): Compares JD keywords against profile
5. **Priority Calculation** (line 426, 447, 467): Scores recommendations

### Pattern 2: Weighted Scoring

**What:** Multi-factor scoring based on source type, proficiency, and match quality

**When to use:** Understanding how final match score is calculated

**Formula:**
```
weightedScore = profileInfo.maxScore * MATCH_TYPE_WEIGHTS[matchType]
```

**Source Weights:**
| Source | Weight | Rationale |
|--------|--------|-----------|
| WorkHistory | 1.0 | Most authoritative |
| Project | 0.8 | Strong evidence |
| Skill | 0.5 | Self-reported |
| Education | 0.3 | Background |
| Training | 0.3 | Supplementary |

**Proficiency Factors:**
| Proficiency | Factor | Rationale |
|-------------|--------|-----------|
| EXPERT | 1.0 | Full mastery |
| ADVANCED | 0.8 | Strong proficiency |
| INTERMEDIATE | 0.6 | Working knowledge |
| BEGINNER | 0.4 | Learning |

**Match Type Weights:**
| Match Type | Weight | Rationale |
|------------|--------|-----------|
| exact | 1.0 | Perfect match |
| expanded | 0.85 | Synonym match (15% discount) |
| phrase_exact | 0.75 | Exact phrase match |
| phrase_partial | 0.60 | Partial phrase match |
| implied | 0 | Advisory only |

### Pattern 3: Priority Algorithm

**What:** Ranks missing keywords by business importance

**When to use:** Understanding which gaps to address first

**Formula:**
```
priorityScore = gapSeverity + scoreImpact + actionability + frequency
```

**Factor Breakdown:**

| Factor | Values | Description |
|--------|--------|-------------|
| gapSeverity | 40 (direct_missing), 25 (phrase_gap), 0 (implied) | How critical is this gap? |
| scoreImpact | 30 (priority), 15 (non-priority) | Does keyword appear multiple times? |
| actionability | 20/15/5/0 | Can user easily address this? |
| frequency | 10 (priority), 0 (non-priority) | Keyword repetition count |

**Priority Score Ranges:**
- 40-95: High priority (direct missing, priority keywords)
- 25-39: Medium priority (phrase gaps)
- 0-24: Low priority (implied recommendations)

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| NLP tokenization | Custom tokenizers | wink-nlp | Battle-tested, handles edge cases |
| Synonym matching | Hardcoded maps | synonyms.json | Extensible, maintainable |
| Skill taxonomy | Custom categorization | taxonomy.json | Industry-standard categories |
| Text normalization | Regex-based | wink-nlp proper | Handles edge cases, internationalization |

## Common Pitfalls

### Pitfall 1: Misunderstanding Gap Types
**What goes wrong:** Treating all missing keywords the same
**Why it happens:** Each gap type has different severity and actionability
**How to avoid:** Document the three gap types (direct_missing, phrase_gap, implied_recommendation)
**Warning signs:** Priority scores don't align with business importance

### Pitfall 2: Ignoring Match Quality Discounts
**What goes wrong:** Assuming synonym matches are equal to exact matches
**Why it happens:** MATCH_TYPE_WEIGHTS apply discounts for match quality
**How to avoid:** Understand that expanded matches have 15% penalty
**Warning signs:** Users confused why high-relevance skills show low scores

### Pitfall 3: Forgetting Profile Evidence Priority
**What goes wrong:** Using taxonomy evidence when phrase evidence exists
**Why it happens:** Code prefers narrative evidence (line 388-404 in parser-engine.service.ts)
**How to avoid:** Document the evidence priority: phraseEvidence > taxonomyEvidence > skillEvidence
**Warning signs:** Incorrect provenance attribution in analysis results

## Code Examples

### Example 1: analyzeJobDescription Entry Point
```typescript
// Source: server/src/parser/parser-engine.service.ts (line 330)
analyzeJobDescription(jobDescription: string, profile: UserProfile, library?: BulletLibrary): KeywordAnalysis {
  // Step 1: Extract keywords from JD
  const extractedKeywords = this.extractKeywords(jobDescription);

  // Step 2: Collect concept candidates (taxonomy, synonyms, implied)
  const jobConceptCandidates = this.collectJobConceptCandidates(jobDescription);

  // Step 3: Map user profile to keywords
  const profileKeywords = this.mapProfileToKeywords(profile);

  // Step 4: Match and score
  // ... matching logic ...

  // Step 5: Calculate priorities
  const priorityResult = this.computeRecommendationPriority(missingKeyword);

  score, summary, matched, missing, suggestions, breakdown, return { keywords };
}
```

### Example 2: Priority Calculation
```typescript
// Source: server/src/parser/parser-engine.service.ts (line 1160)
computeRecommendationPriority(missing: MissingKeyword, suggestion?: Suggestion): PriorityScoreResult {
  // Factor 1: gapSeverity
  let gapSeverity: number;
  switch (missing.gapType) {
    case 'direct_missing': gapSeverity = 40; break;
    case 'phrase_gap': gapSeverity = 25; break;
    case 'implied_recommendation': gapSeverity = 0; break;
  }

  // Factor 2: scoreImpact based on isPriority
  const scoreImpact = missing.isPriority ? 30 : 15;

  // Factor 3: actionability based on suggestion
  let actionability: number;
  if (suggestion?.category === SuggestionCategory.EXISTING_SKILL) actionability = 20;
  else if (suggestion?.category === SuggestionCategory.EXISTING_BULLET) actionability = 15;
  else if (suggestion?.category === SuggestionCategory.CONTENT_GAP) actionability = 5;
  else actionability = 0;

  // Factor 4: frequency
  const frequency = missing.isPriority ? 10 : 0;

  const priorityScore = gapSeverity + scoreImpact + actionability + frequency;
  return { priorityScore, priorityFactors: { gapSeverity, scoreImpact, actionability, frequency } };
}
```

### Example 3: API Controller Entry
```typescript
// Source: server/src/parser/parser.controller.ts
@Controller('parser')
export class ParserController {
  @UseGuards(JwtAuthGuard)
  @Post('analyze')
  async analyzeJobDescription(@Request() req, @Body() body: AnalyzeJobDescriptionDto) {
    const { jobId } = body;
    const userId = req.user.id;
    // Orchestrator fetches profile + JD, then calls parserEngine
    const analysis = await this.jobAnalysisOrchestratorService.analyzeSavedJobDescription(jobId, userId);
    return analysis;
  }
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Simple keyword matching | NLP + taxonomy + synonyms + implied skills | v3.0 | Much higher accuracy |
| Single score | Weighted breakdown by source | v3.1 | Better rationale |
| Flat recommendations | Priority-scored recommendations | v3.1 | Actionable guidance |

**Deprecated/outdated:**
- Simple regex matching: Replaced by wink-nlp
- Hardcoded synonyms: Now in JSON data files

## Open Questions

1. **Should phrase-lexicon be documented in detail?**
   - What we know: Contains role phrases and technical concepts
   - What's unclear: How often it gets updated
   - Recommendation: Include basic structure, reference data files

2. **How do implied skills work end-to-end?**
   - What we know: Implied skills generate advisory recommendations with gapSeverity=0
   - What's unclear: Business logic for when to show vs hide
   - Recommendation: Document as "advisory only" category

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Jest (ts-jest) |
| Config file | server/jest.config.js |
| Quick run command | `npm run test -- server/src/parser/__tests__/recommendation-priority.spec.ts` |
| Full suite command | `npm run test -- server/src` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| DOCS-01 | Parser architecture documented | Manual review | N/A | N/A |
| DOCS-02 | Scoring algorithm documented | Manual review | N/A | N/A |
| DOCS-03 | Priority algorithm documented | Unit test | `npm run test -- server/src/parser/__tests__/recommendation-priority.spec.ts` | YES |

### Sampling Rate
- **Per task commit:** N/A (documentation task)
- **Per wave merge:** Review all docs for accuracy
- **Phase gate:** All three success criteria documented

### Wave 0 Gaps
- None — existing test infrastructure covers priority algorithm verification

## Sources

### Primary (HIGH confidence)
- `server/src/parser/parser-engine.service.ts` - Core parser implementation
- `server/src/analysis/job-analysis-orchestrator.service.ts` - Orchestration
- `shared/src/analysis.schema.ts` - Type definitions (Zod schemas)
- `server/src/parser/__tests__/recommendation-priority.spec.ts` - Priority tests

### Secondary (MEDIUM confidence)
- `server/src/parser/nlp-resources.ts` - NLP utility functions
- `server/src/parser/types.ts` - TypeScript interfaces

### Tertiary (LOW confidence)
- None needed — primary sources are authoritative

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries are documented in code
- Architecture: HIGH - Data flow is clear from code
- Pitfalls: MEDIUM - Based on code review, some potential issues may exist

**Research date:** 2026-03-07
**Valid until:** 30 days (documentation task, stable codebase)
