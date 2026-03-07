# Phase 56: Recommendation Quality & Score Rationale - Research

**Researched:** 2026-03-07
**Domain:** Recommendation prioritization, explainable AI (XAI), gap classification UX
**Confidence:** MEDIUM

## Summary

This research investigates implementation patterns for improving recommendation prioritization and score rationale in the Resume Hub job analysis system. The phase builds on Phase 55's unified analysis UI by adding smarter sorting, clearer gap classification, and explicit score factor explanations.

The existing system already has strong foundations: `ParserEngineService` computes `scoreFactors` for each matched/missing keyword, `GapType` distinguishes `direct_missing` vs `phrase_gap` vs `implied_recommendation`, and `SuggestionCategory` enables CONTENT_GAP prioritization. This phase enhances these existing structures rather than introducing new ones.

**Primary recommendation:** Implement a recommendation priority scoring algorithm that combines gap severity, actionability, and score impact; enhance score rationale UI to show factor contributions; surface phrase partials as "recoverable gaps" with distinct visual treatment.

## User Constraints (from CONTEXT.md)

*No CONTEXT.md exists for this phase - research scope is unconstrained by prior decisions.*

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| EVID-03 | User can understand which factors most influenced the current score and why a recommendation appeared | See "Score Factor Visualization" and "Recommendation Rationale Tracking" sections |
| QUAL-01 | User receives recommendations prioritized by actionability rather than an undifferentiated missing-keyword list | See "Recommendation Priority Scoring" section |
| QUAL-02 | User sees phrase partials and other recoverable gaps surfaced distinctly from exact matches and advisory-only suggestions | See "Gap Classification Enhancement" section |

## Standard Stack

### Core
| Library/Pattern | Version | Purpose | Why Standard |
|-----------------|---------|---------|--------------|
| Existing: `scoreFactors` array | Current | Tracks why each keyword contributed to score | Already in schema, used by ParserEngineService |
| Existing: `GapType` enum | Current | Distinguishes direct_missing, phrase_gap, implied_recommendation | Enables recoverable gap identification |
| Existing: `SuggestionCategory` | Current | CONTENT_GAP, EXISTING_BULLET, EXISTING_SKILL | Enables actionability-based sorting |
| Material-UI Chips/Badges | v5 | Visual gap type indicators | Consistent with Phase 55 UI |
| Material-UI Tooltips | v5 | Inline rationale display | Already used for MissingKeywordTooltip |

### Supporting
| Library/Pattern | Version | Purpose | When to Use |
|-----------------|---------|---------|-------------|
| Weighted scoring algorithm | Custom | Compute recommendation priority scores | For QUAL-01 actionability ranking |
| Factor contribution bars | Custom CSS/MUI | Visualize score factor weights | For EVID-03 score explainability |
| Gap type badges | MUI Chip component | Distinguish gap severities | For QUAL-02 recoverable gap surfacing |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Custom priority score | ML-based ranking | Overkill for current scale; custom is transparent and testable |
| Inline factor display | Separate "explain score" modal | Inline reduces cognitive load; modal adds friction |
| Chip-based gap types | Color-coded sections only | Chips provide explicit labels; colors alone are ambiguous |

**Installation:** No new dependencies required. All patterns use existing MUI and schema infrastructure.

## Architecture Patterns

### Recommended Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│ ParserEngineService (server)                                    │
│                                                                 │
│  analyzeJobDescription()                                        │
│  ├── compute scoreFactors[] for each keyword                   │
│  ├── assign gapType (direct_missing, phrase_gap, implied)      │
│  └── generate suggestions with category + action               │
│                                                                 │
│  NEW: computeRecommendationPriority()                          │
│  └── returns priorityScore for each suggestion/missing item    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ GET /jobs/:id/analysis (canonical route)                        │
│ Returns: JobAnalysis with priorityScore on suggestions/missing  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ JobAnalysisView (client)                                        │
│                                                                 │
│  useSharedJobAnalysis() → analysis                              │
│  ├── sort suggestions by priorityScore (desc)                  │
│  ├── group missing by gapType for visual distinction           │
│  └── render score factors in MatchGauge tooltip/panel          │
└─────────────────────────────────────────────────────────────────┘
```

### Pattern 1: Recommendation Priority Scoring

Compute a priority score for each suggestion/missing keyword based on actionability signals:

```typescript
// server/src/analysis/job-analysis-orchestrator.service.ts

interface RecommendationPriority {
  keyword: string;
  priorityScore: number; // 0-100
  factors: {
    gapSeverity: number;    // 0-40: direct_missing=40, phrase_gap=25, implied=0
    scoreImpact: number;    // 0-30: estimated score gain if closed
    actionability: number;  // 0-20: EXISTING_SKILL=20, EXISTING_BULLET=15, CONTENT_GAP=5
    frequency: number;      // 0-10: isPriority (appears multiple times in JD)
  };
}

function computeRecommendationPriority(
  missing: MissingKeyword,
  suggestion?: Suggestion
): RecommendationPriority {
  // Gap severity: direct gaps hurt more than phrase gaps
  const gapSeverity = {
    'direct_missing': 40,
    'phrase_gap': 25,
    'implied_recommendation': 0,
  }[missing.gapType || 'direct_missing'];

  // Score impact: priority keywords have higher impact
  const scoreImpact = missing.isPriority ? 30 : 15;

  // Actionability: existing content is easier to add than creating new
  const actionability = {
    'EXISTING_SKILL': 20,    // Just add to resume
    'EXISTING_BULLET': 15,   // One-click add from library
    'CONTENT_GAP': 5,        // Requires new content creation
    'implied_recommendation': 0,
  }[suggestion?.category || 'implied_recommendation'];

  // Frequency bonus: keywords appearing multiple times are more important
  const frequency = missing.isPriority ? 10 : 0;

  const priorityScore = gapSeverity + scoreImpact + actionability + frequency;

  return {
    keyword: missing.canonicalId,
    priorityScore,
    factors: { gapSeverity, scoreImpact, actionability, frequency },
  };
}
```

**Source:** Adapted from common recommendation ranking patterns (weighted factor scoring)

### Pattern 2: Score Factor Visualization

Show users what drove their score using a factor breakdown:

```typescript
// client/src/features/jobs/components/ScoreFactorBreakdown.tsx

interface ScoreFactorBreakdownProps {
  score: number;
  matched: MatchedKeyword[];
  missing: MissingKeyword[];
}

export const ScoreFactorBreakdown: React.FC<ScoreFactorBreakdownProps> = ({
  score,
  matched,
  missing,
}) => {
  // Aggregate score factors across all keywords
  const factors = useMemo(() => {
    const allFactors = [
      ...matched.flatMap(m => m.scoreFactors || []),
      ...missing.flatMap(m => m.scoreFactors || []),
    ];

    // Group by kind
    const grouped = new Map<string, { total: number; count: number; items: string[] }>();
    for (const factor of allFactors) {
      const existing = grouped.get(factor.kind) || { total: 0, count: 0, items: [] };
      existing.total += factor.weight;
      existing.count += 1;
      existing.items.push(factor.rationale);
      grouped.set(factor.kind, existing);
    }
    return Array.from(grouped.entries());
  }, [matched, missing]);

  return (
    <Paper variant="outlined" sx={{ p: 2, mt: 3 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2 }}>
        Score Breakdown
      </Typography>
      <Stack spacing={2}>
        {factors.map(([kind, data]) => (
          <Box key={kind}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="body2">{getFactorLabel(kind)}</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {data.total.toFixed(1)}
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={(data.total / data.count) * 100}
              sx={{ height: 6, borderRadius: 3 }}
            />
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
              {data.items[0]}
            </Typography>
          </Box>
        ))}
      </Stack>
    </Paper>
  );
};

function getFactorLabel(kind: string): string {
  const labels: Record<string, string> = {
    'provenance': 'Evidence Source',
    'exact': 'Exact Matches',
    'expanded': 'Synonym Matches',
    'phrase_exact': 'Phrase Matches',
    'phrase_partial': 'Partial Phrases',
    'direct_missing': 'Missing Keywords',
    'phrase_gap': 'Phrase Gaps',
    'priority': 'Priority Bonuses',
  };
  return labels[kind] || kind;
}
```

### Pattern 3: Gap Classification Enhancement

Surface phrase partials as "recoverable gaps" with distinct UI treatment:

```typescript
// client/src/features/jobs/components/MatchComparison.tsx (enhanced)

// Add gap severity metadata
const GAP_SEVERITY = {
  'direct_missing': { level: 'high', color: 'error', label: 'Missing' },
  'phrase_gap': { level: 'medium', color: 'warning', label: 'Recoverable' },
  'implied_recommendation': { level: 'low', color: 'info', label: 'Advisory' },
};

// In rendering, use distinct visual treatment for phrase_gap
const renderMissingKeyword = (kw: MissingKeyword, gapType: GapType) => {
  const severity = GAP_SEVERITY[gapType];

  return (
    <Chip
      label={kw.canonicalId}
      icon={getIconForGapType(gapType)}
      variant="outlined"
      color={severity.color as any}
      sx={{
        // Phrase gaps get dashed border (recoverable), direct gets solid
        borderStyle: gapType === 'phrase_gap' ? 'dashed' : 'solid',
        // Add "recoverable" badge for phrase gaps
        position: 'relative',
        '&::after': gapType === 'phrase_gap' ? {
          content: '"+"',
          position: 'absolute',
          top: -4,
          right: -4,
          background: 'warning.main',
          color: 'warning.contrastText',
          borderRadius: '50%',
          width: 16,
          height: 16,
          fontSize: '0.6rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        } : undefined,
      }}
    />
  );
};
```

### Pattern 4: Recommendation Card with Rationale

Enhance suggestion cards to show why each recommendation appeared:

```typescript
// client/src/features/jobs/components/SuggestionItem.tsx (enhanced)

interface EnhancedSuggestionItemProps {
  suggestion: Suggestion;
  priorityScore: number;
  rationale: string;
}

export const EnhancedSuggestionItem: React.FC<EnhancedSuggestionItemProps> = ({
  suggestion,
  priorityScore,
  rationale,
}) => {
  return (
    <Card variant="outlined" sx={{ mb: 2 }}>
      <CardContent sx={{ py: 1.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
            {suggestion.title}
          </Typography>
          <Chip
            size="small"
            label={`Priority: ${priorityScore}`}
            color={priorityScore >= 70 ? 'error' : priorityScore >= 40 ? 'warning' : 'default'}
          />
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {suggestion.description}
        </Typography>
        <Alert severity="info" sx={{ fontSize: '0.75rem', py: 0.5, px: 1 }}>
          <strong>Why this matters:</strong> {rationale}
        </Alert>
        <Button
          size="small"
          variant="text"
          sx={{ mt: 1 }}
          onClick={handleAction}
        >
          {getButtonText(suggestion.action)}
        </Button>
      </CardContent>
    </Card>
  );
};
```

### Anti-Patterns to Avoid

- **Don't sort suggestions alphabetically or by category alone** - This produces arbitrary ordering that doesn't reflect user needs
- **Don't show score as a single number without breakdown** - Users can't act on opaque scores
- **Don't hide phrase partials in generic "missing" list** - They're recoverable and should feel achievable
- **Don't use technical jargon in rationales** - "phrase_gap" → "Partial match found"

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Priority scoring algorithm | Complex ML model | Weighted factor scoring | Transparent, testable, matches scale |
| Score explainability | Custom charting library | MUI LinearProgress + Typography | Consistent with existing UI |
| Gap type classification | New enum or status field | Existing `GapType` enum | Already computed by ParserEngineService |
| Recommendation generation | External recommendation engine | Existing `generateSuggestions()` in ParserEngineService | Already produces categorized suggestions |
| Rationale strings | AI-generated explanations | Template-based rationales from scoreFactors | Predictable, localizable, testable |

**Key insight:** The existing system already computes most data needed for this phase. The implementation is primarily about: (1) computing priority scores from existing factors, (2) surfacing existing `scoreFactors` in UI, and (3) enhancing visual distinction for gap types already tracked.

## Common Pitfalls

### Pitfall 1: Opaque Priority Sorting
**What goes wrong:** Suggestions appear in arbitrary order; users can't tell which gaps to close first
**Why it happens:** Sorting by simple criteria (alphabetical, category) doesn't reflect actual importance
**How to avoid:** Compute explicit priority scores using weighted factors (gap severity, score impact, actionability, frequency)
**Warning signs:** User feedback like "Why is this suggestion first?" or test participants ignoring top recommendations

### Pitfall 2: Score Black Box
**What goes wrong:** Users see "65%" but can't identify what would move the needle
**Why it happens:** Score computation happens server-side; factors aren't returned to client
**How to avoid:** Return aggregated `scoreFactors` array; render factor contribution bars showing what helped/hurt
**Warning signs:** Support tickets asking "how do I improve my score?" with no self-service answer

### Pitfall 3: Phrase Gaps Feel Impossible
**What goes wrong:** Users see "missing" keywords but don't realize some are partial matches they already have
**Why it happens:** Phrase partials displayed identically to complete misses
**How to avoid:** Visual distinction (dashed border, "+" badge, "Recoverable" label) + tooltip explaining what's already matched
**Warning signs:** Users adding content for keywords they already partially demonstrate

### Pitfall 4: Rationale Fatigue
**What goes wrong:** Every recommendation has a wall of text explaining itself
**Why it happens:** Over-explaining with generic copy
**How to avoid:** One-line rationales tied to specific factors ("This appears 3x in the job description" / "You have this skill—just add it to your resume")
**Warning signs:** Rationale text longer than the suggestion title; user testing shows skimming without comprehension

### Pitfall 5: Priority Score Inflation
**What goes wrong:** All recommendations show "High Priority" badges
**Why it happens:** Scoring thresholds set too low; no normalization
**How to avoid:** Calibrate thresholds using fixture data; ensure score distribution has variance
**Warning signs:** >80% of suggestions score above 70; no visual hierarchy emerges

## Code Examples

### Server: Priority Score Computation

```typescript
// server/src/analysis/job-analysis-orchestrator.service.ts

interface PrioritizedMissing extends MissingKeyword {
  priorityScore: number;
  priorityFactors: {
    gapSeverity: number;
    scoreImpact: number;
    actionability: number;
    frequency: number;
  };
}

computeSuggestionWithPriority(
  missing: MissingKeyword,
  suggestion?: Suggestion
): PrioritizedMissing & { suggestion?: Suggestion } {
  const GAP_SEVERITY: Record<string, number> = {
    'direct_missing': 40,
    'phrase_gap': 25,
    'implied_recommendation': 0,
  };

  const ACTIONABILITY: Record<string, number> = {
    'EXISTING_SKILL': 20,
    'EXISTING_BULLET': 15,
    'CONTENT_GAP': 5,
    'implied_recommendation': 0,
  };

  const gapSeverity = GAP_SEVERITY[missing.gapType || 'direct_missing'];
  const scoreImpact = missing.isPriority ? 30 : 15;
  const actionability = suggestion
    ? ACTIONABILITY[suggestion.category]
    : 0;
  const frequency = missing.isPriority ? 10 : 0;

  const priorityScore = gapSeverity + scoreImpact + actionability + frequency;

  return {
    ...missing,
    priorityScore,
    priorityFactors: { gapSeverity, scoreImpact, actionability, frequency },
    suggestion,
  };
}
```

### Client: Sorted Suggestion Rendering

```typescript
// client/src/features/jobs/components/JobAnalysisView.tsx

const prioritizedSuggestions = useMemo(() => {
  return (analysis?.suggestions || [])
    .map((suggestion) => {
      const missingItem = analysis.missing.find(
        (m) => m.canonicalId === suggestion.keyword
      );
      return {
        suggestion,
        priorityScore: computePriorityScore(missingItem, suggestion),
        rationale: computeRationale(missingItem, suggestion),
      };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);
}, [analysis]);

// Render
{prioritizedSuggestions.map(({ suggestion, priorityScore, rationale }) => (
  <EnhancedSuggestionItem
    key={suggestion.id}
    suggestion={suggestion}
    priorityScore={priorityScore}
    rationale={rationale}
    jobId={job.id}
    resumeId={existingResume?.id}
  />
))}
```

### Client: Score Factor Tooltip on MatchGauge

```typescript
// client/src/features/jobs/components/MatchGauge.tsx (enhanced)

interface MatchGaugeProps {
  score: number;
  matched: MatchedKeyword[];
  missing: MissingKeyword[];
}

export const MatchGauge: React.FC<MatchGaugeProps> = ({
  score,
  matched,
  missing
}) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const aggregatedFactors = useMemo(() => {
    // Aggregate positive (matched) and negative (missing) factors
    const positiveWeight = matched.reduce(
      (sum, m) => sum + (m.scoreFactors?.reduce((s, f) => s + f.weight, 0) || 0),
      0
    );
    const negativeWeight = missing.filter(
      (m) => m.gapType !== 'implied_recommendation'
    ).length * 1.0; // Each gap costs ~1.0

    return { positiveWeight, negativeWeight };
  }, [matched, missing]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Tooltip
        title={
          <Box sx={{ p: 1 }}>
            <Typography variant="caption" sx={{ fontWeight: 'bold', display: 'block', mb: 1 }}>
              Score Factors
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <CheckCircleIcon sx={{ color: 'success.main', fontSize: 16 }} />
              <Typography variant="caption">
                +{aggregatedFactors.positiveWeight.toFixed(1)} from matched keywords
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <RemoveCircleIcon sx={{ color: 'error.main', fontSize: 16 }} />
              <Typography variant="caption">
                -{aggregatedFactors.negativeWeight.toFixed(1)} from missing keywords
              </Typography>
            </Box>
          </Box>
        }
        arrow
      >
        <Box
          onClick={(e) => setAnchorEl(e.currentTarget)}
          sx={{ cursor: 'help' }}
        >
          <Gauge /* ... existing gauge props ... */ />
        </Box>
      </Tooltip>
      {/* ... existing score label ... */}
    </Box>
  );
};
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Single score with no explanation | Score factors returned per keyword | Phase 55 | Users can see what contributed |
| Suggestions sorted by ID/category | Sorted by CONTENT_GAP first | Phase 55 | Basic actionability awareness |
| Missing keywords as flat list | Split by gapType (direct, phrase, advisory) | Phase 55 | Recoverable gaps visible |
| Generic suggestion descriptions | Rationale tied to specific factors | Phase 56 (this phase) | Users understand "why this recommendation" |
| Priority based on single signal | Multi-factor priority scoring | Phase 56 (this phase) | Better actionability ranking |

**Deprecated/outdated:**
- Flat suggestion lists without priority scores: Users can't prioritize their efforts
- Score-only display without factor breakdown: Creates "black box" perception
- Phrase partials mixed with direct missing: Hides recoverable gaps

## Open Questions

1. **What priority score thresholds define "high/medium/low"?**
   - What we know: Scoring range is 0-100 (40+25+30+10 max from factors)
   - What's unclear: Optimal cutoff points for visual badges
   - Recommendation: Analyze fixture data from 10-20 real job analyses; set thresholds at 33rd/67th percentiles

2. **Should priority scores be computed server-side or client-side?**
   - What we know: All input data exists server-side (gapType, isPriority, suggestion category)
   - What's unclear: Whether to extend API response or compute in client
   - Recommendation: Compute server-side; ensures consistency across clients and reduces client complexity

3. **How detailed should score factor tooltips be?**
   - What we know: `scoreFactors` array can have 2-4 entries per keyword
   - What's unclear: Whether to show all factors or aggregate
   - Recommendation: Show top 2 factors by weight; full list creates cognitive overload

4. **Should phrase partials show what was actually matched?**
   - What we know: `sourceTerms` array contains the matched phrase variants
   - What's unclear: Whether users benefit from seeing "matched: frontend, missing: development"
   - Recommendation: Add to tooltip in Phase 56; requires `sourceTerms` enhancement for partial matches

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Jest (server), React Testing Library (client) |
| Config file | Root `package.json` scripts |
| Quick run command | `npm run test:ci` |
| Full suite command | `npm run test:ci` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| EVID-03 | Score factors visible in UI | unit | `npm run test:ci` | ❌ Wave 0: `client/src/features/jobs/components/__tests__/ScoreFactorBreakdown.test.tsx` |
| EVID-03 | Rationale shown for each recommendation | unit | `npm run test:ci` | ❌ Wave 0: `client/src/features/jobs/components/__tests__/EnhancedSuggestionItem.test.tsx` |
| QUAL-01 | Suggestions sorted by priority score | unit | `npm run test:ci` | ❌ Wave 0: `server/src/analysis/__tests__/recommendation-priority.spec.ts` |
| QUAL-02 | Phrase partials visually distinct | unit + visual | `npm run test:ci` | ❌ Wave 0: `client/src/features/jobs/components/__tests__/MatchComparison-gap-types.test.tsx` |

### Sampling Rate
- **Per task commit:** `npm run test:ci`
- **Per wave merge:** `npm run test:ci`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `server/src/analysis/__tests__/recommendation-priority.spec.ts` — unit tests for priority scoring algorithm
- [ ] `client/src/features/jobs/components/__tests__/ScoreFactorBreakdown.test.tsx` — renders factor bars correctly
- [ ] `client/src/features/jobs/components/__tests__/EnhancedSuggestionItem.test.tsx` — shows rationale and priority badge
- [ ] `client/src/features/jobs/components/__tests__/MatchComparison-gap-types.test.tsx` — phrase gaps have distinct visual treatment
- [ ] `client/src/features/jobs/utils/__tests__/priority-computation.test.ts` — client-side priority helpers (if any)

## Sources

### Primary (HIGH confidence)
- Existing `ParserEngineService` (`server/src/parser/parser-engine.service.ts`) — score factor computation, gap type classification
- Existing schema (`shared/src/analysis.schema.ts`) — `GapType`, `SuggestionCategory`, `ScoreFactor` definitions
- Phase 55 implementation (`MatchComparison.tsx`, `JobAnalysisView.tsx`) — current UI patterns for tooltips, sorting

### Secondary (MEDIUM confidence)
- General XAI (explainable AI) patterns — factor contribution visualization is standard practice
- Recommendation system UX literature — actionability-based sorting is well-documented
- Material-UI component patterns — Chip, Tooltip, LinearProgress usage follows library conventions

### Tertiary (LOW confidence)
- ATS system patterns — industry practices not directly verified from vendor documentation
- Optimal threshold values for priority scoring — requires empirical calibration with fixture data

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — Uses existing schema and UI library; no new dependencies
- Architecture: MEDIUM — Patterns adapted from general best practices; implementation details may need adjustment
- Pitfalls: MEDIUM — Based on common UX anti-patterns; specific pitfalls may emerge during implementation

**Research date:** 2026-03-07
**Valid until:** 30 days (stable domain; scoring algorithms don't change rapidly)
