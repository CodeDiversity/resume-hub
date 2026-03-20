# Phase 63: Stats Dashboard - Research

**Researched:** 2026-03-08
**Domain:** React Dashboard UI, Metrics Display, State Management
**Confidence:** HIGH

## Summary

Phase 63 implements a Stats Dashboard for the Applications feature, displaying key job search metrics. The project already has `@mui/x-charts` v8.27.0 installed, making it the natural choice for any data visualization. The dashboard will use MUI components (Card, Grid, Typography) for displaying metrics as simple stat cards, avoiding over-engineering with charts for basic counts.

**Primary recommendation:** Use MUI Card components in a Grid layout to display stats. Since requirements are simple counts/percentages, no charting library is needed. If visualizations are added later, use the existing @mui/x-charts.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 19.2.0 | UI framework | Project baseline |
| TypeScript | ~5.9.3 | Type safety | Project baseline |
| @mui/material | 7.3.8 | UI components | Project standard |
| @mui/icons-material | 7.3.8 | Icons | Project standard |
| @mui/x-charts | 8.27.0 | Charts (if needed) | Already installed |
| @reduxjs/toolkit | 2.11.2 | State management | Project standard |
| @tanstack/react-query | 5.90.21 | Data fetching | Project standard |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| vitest | 4.0.18 | Unit testing | All component tests |
| @testing-library/react | 16.3.2 | Component testing | All React tests |
| @testing-library/jest-dom | 6.9.1 | DOM assertions | All tests |

**Installation:**
No additional packages needed. All required libraries already installed.

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/applications/
├── components/
│   ├── ApplicationStats.tsx      # NEW: Stats dashboard component
│   └── __tests__/
│       └── ApplicationStats.test.tsx  # NEW: Stats tests
├── applicationsSlice.ts         # Existing: Redux slice
└── applicationsApi.ts           # Existing: RTK Query
```

### Pattern 1: Stats Dashboard Layout
**What:** Display metrics in a row of cards at the top of the Applications page
**When to use:** When showing simple key metrics that should be visible at a glance
**Example:**
```tsx
// Source: MUI Grid + Card patterns used in project
import { Box, Grid, Card, CardContent, Typography } from '@mui/material';

<Box sx={{ flexGrow: 1 }}>
  <Grid container spacing={3}>
    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
      <Card>
        <CardContent>
          <Typography color="text.secondary" gutterBottom>
            Total Applications
          </Typography>
          <Typography variant="h4">{totalCount}</Typography>
        </CardContent>
      </Card>
    </Grid>
    {/* Repeat for other stats */}
  </Grid>
</Box>
```

### Pattern 2: Computing Stats from Application Data
**What:** Calculate metrics from the applications array
**When to use:** When stats are derived from existing data (no API changes needed)
**Example:**
```typescript
// Source: Derived from requirements
const totalCount = applications.length;
const responseRate = totalCount > 0
  ? Math.round(((applications.filter(a => a.stage !== 'REJECTED' && a.stage !== 'GHOSTED').length) / totalCount) * 100)
  : 0;
const interviewCount = applications.filter(a => a.stage === 'INTERVIEW').length;
const offerCount = applications.filter(a => a.stage === 'OFFER').length;
```

### Pattern 3: Stage Color Coding
**What:** Use consistent colors for each stage across the app
**When to use:** When displaying stage-related information
**Example:**
```typescript
// Source: Existing Kanban component patterns
const stageColors: Record<string, string> = {
  APPLIED: '#2196f3',    // Blue
  INTERVIEW: '#ff9800',  // Orange
  OFFER: '#4caf50',      // Green
  REJECTED: '#f44336',   // Red
  GHOSTED: '#9e9e9e',    // Gray
};
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Grid layout | Custom CSS Grid | MUI Grid v2 | Already in project, consistent with codebase |
| Card components | Custom cards | MUI Card | Already in project, consistent styling |
| Responsive layout | Media queries | MUI Grid breakpoints | Built-in responsive support |
| Icons for stats | Custom SVGs | MUI Icons | Already installed, consistent look |

**Key insight:** The requirements are simple count/percentage displays. No charting library is needed for this phase. If future phases require charts, use the already-installed @mui/x-charts.

## Common Pitfalls

### Pitfall 1: Displaying Stats for Filtered vs All Applications
**What goes wrong:** Stats show filtered results when user expects total application counts
**Why it happens:** Filtering happens in the parent component, stats need raw data
**How to avoid:** Calculate stats from original `applications` array, not `filteredApplications`
**Warning signs:** Stats change when filters are applied

### Pitfall 2: Division by Zero for Response Rate
**What goes wrong:** NaN or undefined displayed when no applications exist
**Why it happens:** Dividing by zero when calculating percentage
**How to avoid:** Check `totalCount > 0` before calculating, default to 0
**Warning signs:** "NaN%" or broken UI with 0 applications

### Pitfall 3: Response Rate Definition Mismatch
**What goes wrong:** Different interpretation of "response rate" than intended
**Why it happens:** Requirements specify (not Rejected/Ghosted) / total
**How to avoid:** Use exact formula: `(Applied + Interview + Offer) / Total * 100`
**Warning signs:** Confusing "response" with "interview rate" or "offer rate"

## Code Examples

### Stats Card Component Pattern
```typescript
// Source: MUI Card + Typography patterns
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';

interface StatsCardProps {
  title: string;
  value: number | string;
  icon?: React.ReactNode;
  color?: string;
}

export function StatsCard({ title, value, icon, color }: StatsCardProps) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography color="text.secondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4" component="div">
              {value}
            </Typography>
          </Box>
          {icon && (
            <Box sx={{ color, display: 'flex', alignItems: 'center' }}>
              {icon}
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
```

### Integration in ApplicationsPage
```typescript
// Source: Placement between header and filter bar
import { ApplicationStats } from '@/features/applications/components/ApplicationStats';

export function ApplicationsPage() {
  const { data: applications = [] } = useGetApplicationsQuery();

  // ... existing code ...

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', ... }}>
        {/* ... */}
      </Box>

      {/* Stats Dashboard - NEW */}
      <ApplicationStats applications={applications} />

      {/* Filter Bar */}
      <ApplicationFilterBar ... />

      {/* Kanban/List Views */}
      {/* ... */}
    </Box>
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| No stats dashboard | Card-based stats display | Phase 63 | First metrics visibility |
| Stats in separate page | Stats inline at top of page | Phase 63 | Better UX, always visible |

**Deprecated/outdated:**
- None - this is new functionality

## Open Questions

1. **Should stats respond to filters?**
   - What we know: Requirements say "total count of all applications" - suggests ALL, not filtered
   - What's unclear: User might expect filtered counts when searching
   - Recommendation: Show total counts (unfiltered) as primary, consider filter-aware as enhancement

2. **Should stats animate on change?**
   - What we know: MUI supports transitions
   - What's unclear: Is animation a priority for v3.3?
   - Recommendation: Keep it simple for now, add animation if time permits

3. **Where exactly to place the stats?**
   - What we know: Between header and filter bar is common pattern
   - What's unclear: Does this interfere with existing layout?
   - Recommendation: Place above filter bar, below the "Applications" title row

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest 4.0.18 |
| Config file | client/vitest.config.ts |
| Quick run command | `npm run test:run` |
| Full suite command | `npm run test:run` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| APP-11 | Total application count displayed | unit | `npm run test:run -- ApplicationStats.test.tsx` | Need to create |
| APP-12 | Response rate percentage calculated correctly | unit | `npm run test:run -- ApplicationStats.test.tsx` | Need to create |
| APP-13 | Interview count displayed | unit | `npm run test:run -- ApplicationStats.test.tsx` | Need to create |
| APP-14 | Offer count displayed | unit | `npm run test:run -- ApplicationStats.test.tsx` | Need to create |

### Sampling Rate
- **Per task commit:** `npm run test:run -- --run`
- **Per wave merge:** `npm run test:run`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/features/applications/components/__tests__/ApplicationStats.test.tsx` — covers APP-11, APP-12, APP-13, APP-14
- None — existing test infrastructure (vitest, @testing-library) covers all requirements

## Sources

### Primary (HIGH confidence)
- MUI v7 Component APIs - Card, Grid, Typography, Box
- Existing ApplicationFilterBar.tsx component patterns
- Existing ApplicationKanban.tsx for stage color patterns

### Secondary (MEDIUM confidence)
- @mui/x-charts documentation (for potential future use)

### Tertiary (LOW confidence)
- None needed - requirements are straightforward

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - all libraries already in project
- Architecture: HIGH - follows existing project patterns exactly
- Pitfalls: HIGH - well-understood edge cases with clear solutions

**Research date:** 2026-03-08
**Valid until:** 2026-04-08 (30 days for stable feature)
