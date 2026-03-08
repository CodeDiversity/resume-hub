# Phase 56: Recommendation Quality & Score Rationale - Context

**Gathered:** 2026-03-07
**Status:** Ready for planning

<domain>
## Phase Boundary

Improve recommendation prioritization and score explainability in the unified analysis experience:
- Recommendations prioritized by actionability (QUAL-01)
- Phrase partials surfaced distinctly as recoverable gaps (QUAL-02)
- Users can see score factors and recommendation rationale (EVID-03)

Builds on Phase 55's unified analysis UI. Does not add new analysis infrastructure or AI-generated content.

</domain>

<decisions>
## Implementation Decisions

### Priority Scoring Location
- **Server-side computation** — Extend `JobAnalysisOrchestratorService` to compute `priorityScore` for each suggestion/missing keyword
- API response includes `priorityScore` and `priorityFactors` object
- Ensures consistency across all clients, reduces client-side complexity

### Score Factor Display
- **Tooltip on MatchGauge** — Users click/tap the score gauge to see factor breakdown
- Tooltip shows: positive factors (from matched keywords), negative factors (from missing keywords)
- Keeps UI clean; factor details available on-demand rather than always visible

### Gap Type Visual Distinction
- **Dashed border + '+' badge** for `phrase_gap` items
- `direct_missing`: solid border, error color
- `phrase_gap`: dashed border, warning color, "+" badge in top-right corner
- `implied_recommendation`: outlined style, info color (advisory only)

### Rationale Depth
- **Brief one-line rationales** — scannable explanations tied to specific factors
- Examples: "Appears 3x in the job description", "You have this skill—just add it to your resume"
- Avoid walls of text; rationale supports action, doesn't replace it

### Claude's Discretion
- Exact priority score thresholds for "high/medium/low" badges (recommend: calibrate using 10-20 fixture analyses)
- Tooltip content structure (which factors to show, aggregation approach)
- Exact MUI styling (spacing, colors within the established palette)
- Test fixture design for priority scoring algorithm

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `ParserEngineService` — Already computes `scoreFactors[]` for each keyword; can extend with `computeRecommendationPriority()`
- `MissingKeywordTooltip` — Already shows gapType, category, rationale; can enhance with "Recoverable" label for phrase_gap
- `MatchComparison.tsx` — Already renders keywords by gapType; add visual distinction (dashed border, badge)
- `JobAnalysisView.tsx` — Already sorts suggestions by CONTENT_GAP; extend to use `priorityScore`
- `MatchGauge.tsx` — Already has tooltip infrastructure; add factor breakdown content

### Established Patterns
- Server-side analysis orchestration via `JobAnalysisOrchestratorService` (Phase 53)
- Client consumes via `useSharedJobAnalysis` hook (Phase 54)
- Gap type classification: `direct_missing`, `phrase_gap`, `implied_recommendation`
- Suggestion categories: `CONTENT_GAP`, `EXISTING_BULLET`, `EXISTING_SKILL`

### Integration Points
- `GET /jobs/:id/analysis` — Canonical analysis route; extend response schema with `priorityScore`
- `JobAnalysisView` — Main rendering component; wire up sorted suggestions and tooltip trigger
- `MatchGauge` — Add factor breakdown tooltip content

</code_context>

<specifics>
## Specific Ideas

**Priority scoring algorithm (from research):**
```
priorityScore = gapSeverity(0-40) + scoreImpact(0-30) + actionability(0-20) + frequency(0-10)
```
- `gapSeverity`: direct_missing=40, phrase_gap=25, implied=0
- `scoreImpact`: isPriority=30, else=15
- `actionability`: EXISTING_SKILL=20, EXISTING_BULLET=15, CONTENT_GAP=5
- `frequency`: isPriority=10, else=0

**Rationale templates:**
- "Appears {count}x in the job description" (for isPriority keywords)
- "You have this skill—just add it to your resume" (for EXISTING_SKILL suggestions)
- "Add this content from your bullet library" (for EXISTING_BULLET)
- "Create new content to demonstrate this skill" (for CONTENT_GAP)

**Visual distinction for phrase_gap:**
- Border: `borderStyle: 'dashed'` (vs solid for direct_missing)
- Badge: "+" position absolute, top-right, warning color
- Label: "Recoverable" in tooltip

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 56-recommendation-quality-score-rationale*
*Context gathered: 2026-03-07*
