<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Findings layout: Matched, missing, partial, and advisory findings displayed as stacked sections with clear section headers
- Evidence highlighting: Interactive tooltips on highlighted keywords
- Action integration: Primary CTA "Tailor Resume" button at top of analysis section; suggestion cards sorted by impact/priority
- Terminology: Score + Label format ("85% - Great Match" style)

### Claude's Discretion
- Exact score thresholds for labels (e.g., what % = "Great Match" vs "Good Match")
- Precise wording of category labels
- Tooltip content and styling details
- Sorting algorithm for suggestion cards by impact
- Color scheme and visual polish

### Deferred Ideas (OUT OF SCOPE)
None - discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| ANLY-03 | Consistent terminology, score labels, and recommendation language | MatchGauge label format, MatchComparison terminology unification |
| EVID-01 | Layered explanation (matched, missing, partial, advisory) | MatchBreakdown already has 4 sections; needs integration into stacked layout |
| EVID-02 | Highlighted job-description evidence aligns with score breakdown | Interactive tooltip enhancement on keywords |
| ACTN-01 | Users can act on gaps directly from analysis screen | Primary CTA at top, suggestion card sorting |
| QUAL-02 | Phrase partials surfaced distinctly from exact matches | Partial section already exists in MatchBreakdown |
</phase_requirements>

# Phase 55: Unified Explainability Experience - Research

**Researched:** 2026-03-06
**Domain:** React/TypeScript UI - Analysis Display UX Enhancement
**Confidence:** HIGH

## Summary

Phase 55 focuses on unifying the analysis display experience by restructuring the `JobAnalysisView` components to present a consistent, layered explanation model. The existing codebase already contains most infrastructure: `MatchBreakdown` has four sections (matched evidence, phrase partials, direct missing terms, implied recommendations), and `MatchGauge` displays scores. The primary work involves adding score labels to MatchGauge, restructuring MatchComparison into stacked sections, adding tooltips to missing keywords, placing a primary CTA at the top, and sorting suggestion cards by impact.

**Primary recommendation:** Enhance existing MatchGauge with label, restructure MatchComparison to stacked layout matching MatchBreakdown's four-section model, add primary "Tailor Resume" CTA, and implement suggestion sorting by priority.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 19.2.0 | UI framework | Primary UI library in codebase |
| MUI (Material UI) | 7.3.8 | Component library | All UI components use MUI (Box, Typography, Paper, Chip, Card, Button, Tooltip, Grid) |
| @mui/x-charts | 8.27.0 | Gauge visualization | MatchGauge uses Gauge component |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Vitest | 4.0.18 | Test runner | Unit tests for components |
| @testing-library/react | 16.3.2 | Component testing | Test utilities |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Custom tooltip | Reach UI Tippy.js | MUI Tooltip already in use; custom solution unnecessary |
| Recharts for gauge | Chart.js, Visx | @mui/x-charts already provides Gauge; no additional dependency needed |

**Installation:**
No new packages needed - all required libraries already in use.

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/jobs/
├── components/
│   ├── JobAnalysisView.tsx      # Main container - orchestrates all sub-components
│   ├── MatchGauge.tsx          # Score display with label enhancement
│   ├── MatchComparison.tsx     # Keywords display - restructure to stacked sections
│   ├── MatchBreakdown.tsx      # Score breakdown (already has 4 sections)
│   └── HighlightedText.tsx     # JD highlighting with tooltips
├── hooks/
│   └── useSharedJobAnalysis.ts # Data fetching hook
└── jobsApi.ts                  # API types and RTK Query
```

### Pattern 1: Stacked Sections Layout
**What:** Display matched, missing, partial, and advisory findings as vertically stacked sections with clear headers
**When to use:** When presenting categorized analysis findings that need visual separation
**Example:**
```typescript
// MatchComparison.tsx restructure - stacked layout
<Grid container spacing={2}>
  <Grid size={{ xs: 12 }}>
    <MatchedSection keywords={matched} />
  </Grid>
  <Grid size={{ xs: 12 }}>
    <DirectMissingSection keywords={directMissing} />
  </Grid>
  <Grid size={{ xs: 12 }}>
    <PhrasePartialSection keywords={phrasePartial} />
  </Grid>
  <Grid size={{ xs: 12 }}>
    <AdvisorySection keywords={implied} />
  </Grid>
</Grid>
```
**Source:** Based on existing MatchBreakdown.tsx pattern (lines 213-259)

### Pattern 2: Score + Label Format
**What:** Display score as "85% - Great Match" with color-coded label
**When to use:** When score needs user-friendly interpretation beyond raw percentage
**Example:**
```typescript
// MatchGauge.tsx - add label
const getScoreLabel = (score: number): string => {
  if (score >= 80) return 'Great Match';
  if (score >= 60) return 'Good Match';
  if (score >= 40) return 'Fair Match';
  return 'Needs Work';
};

// Display: "85% - Great Match" with color matching gauge
```

### Pattern 3: Interactive Tooltips on Keywords
**What:** Hover/click on keywords shows match status, category, and provenance
**When to use:** When evidence needs to connect to score breakdown
**Example:**
```typescript
// Based on existing ProvenanceTooltip in MatchComparison.tsx (lines 31-45)
const KeywordTooltip = ({ keyword, provenance }) => (
  <Box sx={{ p: 1 }}>
    <Typography variant="subtitle2">{keyword.canonicalId}</Typography>
    <Chip label={keyword.category} size="small" />
    {provenance?.map(p => (
      <Typography key={p.source} variant="caption">{p.source}: {p.detail}</Typography>
    ))}
  </Box>
);
```

### Pattern 4: Primary CTA with Context Navigation
**What:** "Tailor Resume" button at top of analysis that navigates with job context
**When to use:** When primary action should be prominent and carry context
**Example:**
```typescript
// JobAnalysisView.tsx - add CTA at top
<Box sx={{ mb: 3 }}>
  <Button
    variant="contained"
    size="large"
    startIcon={<EditIcon />}
    onClick={() => navigate(`/resumes/build?job=${jobId}&resume=${resumeId}`)}
    sx={{ width: '100%' }}
  >
    Tailor Resume
  </Button>
</Box>
```
**Source:** Based on existing navigation in SuggestionItem (JobAnalysisView.tsx lines 73-96)

### Pattern 5: Suggestion Card Sorting by Impact
**What:** Sort suggestion cards by priority (content gaps first, then existing bullets/skills)
**When to use:** When recommendations need to be actionable in priority order
**Example:**
```typescript
const sortedSuggestions = [...suggestions].sort((a, b) => {
  // Content gaps first (highest priority)
  if (a.category === 'CONTENT_GAP' && b.category !== 'CONTENT_GAP') return -1;
  if (b.category === 'CONTENT_GAP' && a.category !== 'CONTENT_GAP') return 1;
  // Then by action type
  const actionOrder = { CREATE_CONTENT: 0, ADD_TO_RESUME: 1, UPDATE_SKILLS: 2 };
  return actionOrder[a.action] - actionOrder[b.action];
});
```

### Anti-Patterns to Avoid
- **Duplicate sections:** Don't show both MatchComparison (2-column) AND MatchBreakdown (4-column) as separate unrelated sections - they should present unified layered view
- **Missing keyword tooltips:** Currently only matched keywords have tooltips - missing keywords need the same treatment
- **Unsorted suggestions:** Don't show suggestions in arbitrary order - users need priority-sorted actionable insights
- **Score without context:** Don't show percentage alone - users need the label interpretation

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Score gauge visualization | Custom SVG/Canvas gauge | @mui/x-charts Gauge | Already integrated, handles accessibility |
| Tooltip component | Custom tooltip library | MUI Tooltip | Already in use, consistent styling |
| Grid layout | Custom CSS Grid | MUI Grid v2 | Already in use |
| Button variants | Custom button styles | MUI Button with sx props | Already in use |

**Key insight:** The analysis display infrastructure is already built with MUI components. The work is enhancement, not new construction.

## Common Pitfalls

### Pitfall 1: Overlapping Section Content
**What goes wrong:** Stacked sections can look cluttered if not properly spaced
**Why it happens:** Adding new sections (partial, advisory) without adjusting spacing
**How to avoid:** Use consistent `spacing={2}` on Grid containers and `mb: 2` or `mb: 3` on each section Paper
**Warning signs:** Vertical scroll becomes too long, sections run together visually

### Pitfall 2: Inconsistent Terminology Between Components
**What goes wrong:** MatchComparison says "Matched Skills" while MatchBreakdown says "Matched evidence"
**Why it happens:** Components developed at different times with different naming
**How to avoid:** Define shared terminology constants, apply consistently across components
**Warning signs:** Different section headers for same data categories

### Pitfall 3: Tooltip Performance Issues
**What goes wrong:** Tooltips with complex content can cause rendering lag
**Why it happens:** Rendering heavy components inside tooltip on hover
**How to avoid:** Use MUI Tooltip's `loading` prop for async content, memoize tooltip content
**Warning signs:** Hover feels sluggish, console shows performance warnings

### Pitfall 4: Breaking Existing Navigation
**What goes wrong:** Adding CTA or changing layout breaks existing navigation patterns
**Why it happens:** Not preserving existing URL params (job, resume, autoAdd, autoCreate)
**How to avoid:** Test navigation from both JobDetailPage and JobAnalysisPage routes
**Warning signs:** Users lose context when navigating to resume builder

### Pitfall 5: Missing Edge Case Data
**What goes wrong:** New sections (partial, advisory) show empty states incorrectly
**Why it happens:** Not handling empty arrays in all four section types
**How to avoid:** Use existing pattern from MatchBreakdown with `emptyMessage` props (lines 87-90)
**Warning signs:** Empty sections show wrong icons or messages

## Code Examples

### Score Label Enhancement (MatchGauge)
```typescript
// Source: MatchGauge.tsx existing structure + enhancement
interface MatchGaugeProps {
  score: number;
  showLabel?: boolean; // new prop
}

export const MatchGauge: React.FC<MatchGaugeProps> = ({ score, showLabel = true }) => {
  const theme = useTheme();

  const getColor = (val: number) => {
    if (val >= 80) return theme.palette.success.main;
    if (val >= 50) return theme.palette.warning.main;
    return theme.palette.error.main;
  };

  const getLabel = (val: number) => {
    if (val >= 80) return 'Great Match';
    if (val >= 60) return 'Good Match';
    if (val >= 40) return 'Fair Match';
    return 'Needs Work';
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Gauge
        width={150}
        height={150}
        value={score}
        // ... existing gauge config
      />
      {showLabel && (
        <Typography
          variant="subtitle1"
          sx={{ mt: 1, fontWeight: 600, color: getColor(score) }}
        >
          {score}% - {getLabel(score)}
        </Typography>
      )}
    </Box>
  );
};
```

### Stacked Sections (MatchComparison)
```typescript
// Source: MatchBreakdown.tsx sections 213-259 as template
const SectionPaper: React.FC<{
  title: string;
  icon: React.ReactNode;
  count: number;
  tone: 'success' | 'warning' | 'info';
  children: React.ReactNode;
  emptyMessage: string;
}> = ({ title, icon, count, tone, children, emptyMessage }) => (
  <Paper
    variant="outlined"
    sx={{
      p: 2,
      borderLeft: `4px solid`,
      borderColor: `${tone}.main`,
      mb: 2,
    }}
  >
    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
      {icon}
      <Typography variant="h6">{title}</Typography>
      <Chip label={count} size="small" />
    </Stack>
    <Divider sx={{ mb: 2 }} />
    {children}
  </Paper>
);
```

### Tooltip for Missing Keywords
```typescript
// Source: MatchComparison.tsx lines 60-82 (matched tooltip) - extend to missing
const MissingKeywordTooltip = ({ keyword, hasSuggestion }: {
  keyword: MissingKeyword;
  hasSuggestion: boolean;
}) => (
  <Box sx={{ p: 1 }}>
    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
      <Typography variant="subtitle2">{keyword.canonicalId}</Typography>
      <Chip
        label={keyword.gapType === 'phrase_gap' ? 'Partial Match' : 'Missing'}
        size="small"
        color={keyword.gapType === 'phrase_gap' ? 'warning' : 'error'}
      />
    </Stack>
    {keyword.category && (
      <Chip label={keyword.category} size="small" variant="outlined" />
    )}
    {keyword.rationale && (
      <Typography variant="body2" sx={{ mt: 1 }}>{keyword.rationale}</Typography>
    )}
    {hasSuggestion && (
      <Typography variant="caption" color="primary">
        Suggestion available - click to view
      </Typography>
    )}
  </Box>
);
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Side-by-side matched/missing | Stacked sections | Phase 55 (planned) | Better scannability, clearer category separation |
| Score only (percentage) | Score + Label | Phase 55 (planned) | Users understand score meaning at a glance |
| No tooltips on missing keywords | Interactive tooltips on all | Phase 55 (planned) | Evidence transparency |
| Unsorted suggestions | Impact-sorted suggestions | Phase 55 (planned) | Priority-first actionability |

**Deprecated/outdated:**
- MatchComparison 2-column layout: Being replaced with stacked sections in Phase 55
- Score-only gauge: Being enhanced with label in Phase 55

## Open Questions

1. **Score thresholds**
   - What we know: MatchGauge has existing color thresholds (80 = success, 50 = warning)
   - What's unclear: Exact label text and boundary percentages
   - Recommendation: Use thresholds aligned with existing colors (80+, 50-79, <50)

2. **Suggestion sorting algorithm**
   - What we know: Categories exist (CONTENT_GAP, EXISTING_BULLET, EXISTING_SKILL)
   - What's unclear: Within-category sort order, whether to factor in keyword priority
   - Recommendation: CONTENT_GAP first (most actionable), then by keyword priority

3. **Partial match section integration**
   - What we know: MatchBreakdown already has phrase partials section
   - What's unclear: Whether to duplicate in MatchComparison or reference MatchBreakdown
   - Recommendation: Keep separate for now; MatchComparison shows keywords, MatchBreakdown shows evidence

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.0.18 |
| Config file | vitest.config.ts |
| Quick run command | `npm run test:run -- --filter="JobAnalysis"` |
| Full suite command | `npm run test:run` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| ANLY-03 | Score displays with label | unit | `vitest run client/src/features/jobs/components/__tests__/MatchGauge.test.tsx` | NO - needs creation |
| ANLY-03 | Consistent terminology | unit | Existing component test review | N/A |
| EVID-01 | Stacked sections layout | unit | `vitest run client/src/features/jobs/components/__tests__/JobAnalysisView.test.tsx` | YES |
| EVID-02 | Interactive tooltips on keywords | unit | `vitest run client/src/features/jobs/components/__tests__/MatchComparison.test.tsx` | NO - needs creation |
| ACTN-01 | Primary CTA present | unit | Existing component test | N/A |
| ACTN-01 | Suggestions sorted by impact | unit | `vitest run client/src/features/jobs/components/__tests__/JobAnalysisView.test.tsx` | YES |
| QUAL-02 | Partial matches distinct | unit | Existing MatchBreakdown test | N/A |

### Sampling Rate
- **Per task commit:** `npm run test:run -- --filter="JobAnalysis"`
- **Per wave merge:** `npm run test:run`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/features/jobs/components/__tests__/MatchGauge.test.tsx` — tests for score label display
- [ ] `client/src/features/jobs/components/__tests__/MatchComparison.test.tsx` — tests for tooltip behavior
- Existing `JobAnalysisView.test.tsx` may need updates for new stacked layout

## Sources

### Primary (HIGH confidence)
- Existing codebase: `JobAnalysisView.tsx`, `MatchGauge.tsx`, `MatchComparison.tsx`, `MatchBreakdown.tsx`
- Package versions from `client/package.json`: React 19.2.0, MUI 7.3.8, @mui/x-charts 8.27.0

### Secondary (MEDIUM confidence)
- MUI Tooltip documentation patterns (existing usage in codebase)
- MatchBreakdown.tsx section structure as template for stacked layout

### Tertiary (LOW confidence)
- Score label UX patterns from general UX knowledge (no specific source verification)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries already in use, no new dependencies
- Architecture: HIGH - Based on existing codebase patterns
- Pitfalls: MEDIUM - Identified from codebase analysis and common MUI patterns
- Tooltips: HIGH - Existing implementation in MatchComparison provides template
- Testing: MEDIUM - Test patterns identified, some files need creation

**Research date:** 2026-03-06
**Valid until:** 30 days (stable phase - UI enhancement, not breaking changes)
