# Phase 55: Unified Explainability Experience - Context

**Gathered:** 2026-03-06
**Status:** Ready for planning

<domain>
## Phase Boundary

Present one shared analysis screen with aligned terminology, layered evidence, and in-context actions. Users see one coherent analysis surface regardless of where they entered from (job detail or legacy parse route). This unifies the experience that Phase 54 made accessible via a single entry path.

**Scope**: UI/UX improvements to the analysis display — terminology, layout, evidence highlighting, action integration. Does not change the underlying analysis engine or scoring logic.

</domain>

<decisions>
## Implementation Decisions

### Findings Layout
- Matched, missing, partial, and advisory findings displayed as **stacked sections** with clear section headers
- Each category visually separated for easy scanning
- Partial matches (recoverable gaps like phrase fragments) and advisory suggestions (nice-to-have) added as new sections beyond the current matched/missing comparison

### Evidence Highlighting
- **Interactive tooltips** on highlighted keywords: clicking/hovering shows match status, category, and relevance
- Existing color-coding by category (technical, soft, tool) preserved
- Tooltip provides detail that connects to the score breakdown

### Action Integration
- **Primary CTA "Tailor Resume"** button at top of analysis section
- Suggestion cards sorted by impact/priority below
- Existing "Add to Resume", "Add Bullet", "Add Skill" action buttons on cards preserved
- Context parameters (job ID, resume ID, auto-add/auto-create) passed through navigation

### Terminology & Labels
- **Score + Label** format: "85% - Great Match" style (exact thresholds TBD in planning)
- Recommendation category names: "Missing", "Suggested", "Advisory" (exact labels TBD in planning)
- Section headers: "Match Analysis" (existing), "Actionable Insights" (existing)
- User said "you decide" — exact terminology details are Claude's discretion

### Claude's Discretion
- Exact score thresholds for labels (e.g., what % = "Great Match" vs "Good Match")
- Precise wording of category labels
- Tooltip content and styling details
- Sorting algorithm for suggestion cards by impact
- Color scheme and visual polish

</decisions>

<specifics>
## Specific Ideas

- Interactive tooltips should feel responsive and not block scrolling
- "Tailor Resume" CTA should stand out visually as the primary action
- Partial matches should be visually distinct from exact matches (e.g., dashed underline or different color)
- Advisory suggestions should be deprioritized visually compared to content gaps

</specifics>

.code_context
## Existing Code Insights

### Reusable Assets
- `JobAnalysisView.tsx`: Main analysis component, already has MatchGauge, MatchComparison, MatchBreakdown
- `MatchGauge.tsx`: Circular score display component
- `MatchComparison.tsx`: Side-by-side matched/missing display
- `MatchBreakdown.tsx`: Score breakdown by category
- `HighlightedText.tsx`: Keyword highlighting in job description
- `SuggestionItem` component in JobAnalysisView: Cards with action buttons already implemented
- `useSharedJobAnalysis` hook: Provides canonical analysis data

### Established Patterns
- MUI components (Box, Typography, Paper, Chip, Card, Button)
- State machine: loading/error/empty/success states already handled
- Navigation pattern: URL params for passing context to resume builder
- RTK Query for data fetching

### Integration Points
- Analysis view rendered in JobDetailPage and JobAnalysisPage
- "Tailor Resume" navigates to `/resumes/build?job={id}&resume={id}`
- Suggestion actions navigate with `autoAdd`, `autoCreate`, `keyword` params

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 55-unified-explainability-experience*
*Context gathered: 2026-03-06*
