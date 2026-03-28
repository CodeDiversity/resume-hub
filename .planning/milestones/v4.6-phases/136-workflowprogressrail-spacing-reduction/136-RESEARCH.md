# Phase 136: WorkflowProgressRail Spacing Reduction - Research

**Researched:** 2026-03-28
**Domain:** MUI (Material UI) spacing/typography system
**Confidence:** HIGH

## Summary

Phase 136 requires reducing the vertical footprint of the WorkflowProgressRail component by tightening spacing values. All changes are isolated to a single component file with three simple MUI prop changes: Paper container padding (`p: 2` to `p: 1.5`), Stack spacing (`spacing={1.25}` to `spacing={0.75}`), and step item vertical padding (`py: 1` to `py: 0.5`). The UI-SPEC.md provides complete specifications, eliminating the need for alternative approaches.

**Primary recommendation:** Apply the three spacing changes exactly as specified in the UI-SPEC.md Component Change Contract section.

## User Constraints (from CONTEXT.md)

### Locked Decisions
- All spacing changes isolated to WorkflowProgressRail component only
- No other components may be modified in this phase
- No structure changes (step count, order, labels, or content)

### Claude's Discretion
- No discretion areas identified; UI-SPEC.md provides complete specifications

### Deferred Ideas (OUT OF SCOPE)
- Changing step count or order
- Modifying step labels or content

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| UI-01 | WorkflowProgressRail step items use tighter vertical padding (py: 0.5 instead of py: 1) | Component uses MUI `py` shorthand; line 67 in WorkflowProgressRail.tsx |
| UI-02 | WorkflowProgressRail stack spacing reduced (spacing: 0.75 instead of 1.25) | MUI Stack `spacing` prop accepts numbers; line 42 in WorkflowProgressRail.tsx |
| UI-03 | WorkflowProgressRail paper padding reduced (p: 1.5 instead of p: 2) | MUI Paper `p` shorthand; line 35 in WorkflowProgressRail.tsx |
| UI-04 | Overall workflow progress bar fits on a standard 768px screen without scrolling | Success criterion; achieved via combined spacing reductions |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @mui/material | existing | Component library | Already used in project |
| @mui/icons-material | existing | Icon library | Already used in project |

No version changes or new dependencies required for this phase.

### Alternatives Considered
None - UI-SPEC.md provides explicit values with no alternatives.

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/resumes/components/build-resume/
└── WorkflowProgressRail.tsx  (target file, 115 lines)
```

### Pattern: MUI Spacing Shorthand
**What:** MUI's shorthand notation for padding/margin (`p`, `px`, `py`, `pt`, `pb`, `pl`, `pr`)
**When to use:** When specifying component padding in `sx` prop or theme
**Example:**
```typescript
// Source: MUI v5+ official documentation
<Paper sx={{ p: 2 }}>  // padding: 16px (theme.spacing(2))
<Paper sx={{ p: 1.5 }}> // padding: 12px (theme.spacing(1.5))
```

### Pattern: MUI Stack Spacing
**What:** MUI Stack uses numeric spacing values that map to `theme.spacing(n)`
**When to use:** Vertical or horizontal spacing between Stack children
**Example:**
```typescript
// Source: MUI v5+ official documentation
<Stack spacing={1.25}>  // gap: 10px (theme.spacing(1.25))
<Stack spacing={0.75}>   // gap: 6px (theme.spacing(0.75))
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Spacing scale | Custom CSS margins | MUI `sx` prop or theme spacing | MUI theme.spacing() ensures consistency; numbers automatically multiply by theme spacing unit (8px by default) |

## Common Pitfalls

### Pitfall 1: Forgetting MUI Theme Multiplier
**What goes wrong:** Values like `0.75` may appear smaller than expected if theme spacing unit is not 8px
**Why it happens:** MUI Stack `spacing={0.75}` produces `gap: 6px` only if `theme.spacing(1) = 8px`
**How to avoid:** This project uses default MUI theme where `theme.spacing(1) = 8px`, so values in UI-SPEC.md are correct
**Warning signs:** Spacing appears inconsistent after change

### Pitfall 2: Partial Changes
**What goes wrong:** Only changing some spacing values leads to visual imbalance
**Why it happens:** UI-SPEC.md specifies coordinated reductions across all three elements
**How to avoid:** Apply all three changes together as specified in Component Change Contract
**Warning signs:** Rail appears lopsided or elements feel misaligned

## Code Examples

### Current Implementation (WorkflowProgressRail.tsx)
```typescript
// Line 35 - Paper container
<Paper
  variant="outlined"
  sx={{
    position: { md: 'sticky' },
    top: { md: 88 },
    p: 2,  // <- Change to p: 1.5
  }}
>

// Line 42 - Stack spacing
<Stack spacing={1.25}>  // <- Change to spacing={0.75}
  {stages.map((stage, index) => ...)}
</Stack>

// Line 67 - Step item py (inside sx prop)
sx={(theme) => ({
  // ...
  px: 1.25,
  py: 1,  // <- Change to py: 0.5
  // ...
})}
```

### Required Changes
| Line | Element | Old | New |
|------|---------|-----|-----|
| ~35 | Paper padding | `p: 2` | `p: 1.5` |
| ~42 | Stack spacing | `spacing={1.25}` | `spacing={0.75}` |
| ~67 | Step item py | `py: 1` | `py: 0.5` |

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Loose spacing (py: 1, spacing: 1.25, p: 2) | Tight spacing (py: 0.5, spacing: 0.75, p: 1.5) | This phase | Fits on 768px screens without scrolling |

**Deprecated/outdated:** None

## Open Questions

1. **Is fractional spacing (0.75) fully supported?**
   - What we know: MUI documentation shows numeric spacing values work with decimals
   - What's unclear: None - this is standard MUI behavior
   - Recommendation: Proceed with UI-SPEC values

2. **Are visual regression tests needed for spacing-only changes?**
   - What we know: Project has `tests/visual/` Playwright tests
   - What's unclear: Whether Phase 136 requires new visual tests
   - Recommendation: Standard unit test verification sufficient; visual tests are optional for spacing-only changes

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (unit tests), Playwright (visual/e2e tests) |
| Config file | `client/vitest.config.ts` |
| Quick run command | `cd client && npx vitest run --reporter=dot` |
| Full suite command | `cd client && npm test` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| UI-01 | Step items use py: 0.5 | manual | Visual inspection | N/A |
| UI-02 | Stack spacing is 0.75 | manual | Visual inspection | N/A |
| UI-03 | Paper padding is p: 1.5 | manual | Visual inspection | N/A |
| UI-04 | Fits on 768px screen | manual | Viewport test at 768px | N/A |

**Note:** This is a visual/spacing-only change with no logic to test. Verification is manual via browser at 768px viewport width. The Playwright visual tests capture screenshots but are not strictly required for this phase.

### Wave 0 Gaps
None - existing test infrastructure covers the project; Phase 136 requires no new test files.

## Sources

### Primary (HIGH confidence)
- `client/src/features/resumes/components/build-resume/WorkflowProgressRail.tsx` - Current implementation
- `136-UI-SPEC.md` - Design contract with exact values

### Secondary (MEDIUM confidence)
- MUI v5+ official documentation - Spacing shorthand notation

### Tertiary (LOW confidence)
- None required

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - MUI is the established project standard
- Architecture: HIGH - Single component change, well-understood
- Pitfalls: HIGH - Straightforward spacing reduction with explicit UI-SPEC

**Research date:** 2026-03-28
**Valid until:** 2026-04-28 (spacing-only change, not expected to change)
