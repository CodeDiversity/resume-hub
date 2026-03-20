# Phase 69: Dashboard Metrics - Research

**Researched:** 2026-03-10
**Domain:** Dashboard Metrics & Data Visualization
**Confidence:** HIGH

## Summary

The goal of this phase is to transform the existing `/dashboard` from a simple resume list into a comprehensive "Job Search Command Center." This involves extending `Dashboard.tsx` with metrics (application stage counts, response/interview rates), a combined activity feed, and an upcoming interviews widget. 

We will leverage **MUI X Charts** (specifically horizontal bar charts) for visual distribution and **RTK Query** for client-side data aggregation. No new backend endpoints are required as existing `getApplications` and `getInterviews` provide sufficient data.

**Primary recommendation:** Create a `DashboardMetrics` feature directory to house the aggregation logic and UI components, then compose them into the existing `Dashboard.tsx`.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Extend the existing dashboard page instead of creating a new page for Phase 69.
- Metrics should lead the page and resume-sharing management should remain lower on the dashboard.
- The overall page should feel like a unified, roomy progress tracker rather than a dense utility console.
- On mobile, users should see the metrics summary before the resume management list.
- Show stage counts with both exact numbers and a compact visual distribution.
- Use a horizontal bar chart alongside count-based stage presentation.
- Keep per-stage detail to stage name plus count only; no extra percentages or helper copy in the primary overview.
- Use the established stage colors as the main visual cue.
- If the user has no applications yet, show an encouraging empty state rather than hiding the widget.
- Keep the quick stats area optimized for fast scanning, consistent with the dashboard-first composition.
- Show total applications, response rate, and interview rate as the key high-level metrics for this phase.
- Use the existing card-based stat language rather than introducing a second visual system.
- Show a single mixed feed containing both application activity and interview activity.
- Display the 10 most recent items in strict reverse-chronological order.
- Each activity row should be compact: one clear summary line plus timestamp.
- Feed items should be clickable and take the user to the most relevant existing record context.
- If there is no activity yet, show a friendly placeholder instead of hiding the section.
- Show only scheduled interviews that are in the future.
- Limit the widget to the next 3 interviews, sorted soonest first.
- Each row should show essentials only: company, related role/application, interview type, and scheduled date/time.
- Interview rows should open the relevant existing application/interview context when selected.
- If there are no upcoming interviews, keep the panel visible with an encouraging empty state.

### Claude's Discretion
- Exact spacing, typography, and responsive breakpoints within the roomy dashboard direction.
- Exact composition of the metric grid and how the chart and counts share space.
- Exact wording for empty states, so long as they stay encouraging and concise.
- Exact iconography and visual polish for cards, feed rows, and interview items.

### Deferred Ideas (OUT OF SCOPE)
- Funnel visualization beyond the simple stage overview remains out of scope for this phase.
- Time-in-stage metrics remain deferred to a future advanced dashboard phase.
- Public resume analytics and recommendation-style dashboard guidance remain out of scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| DASH-01 | User sees application overview with counts by stage | MUI X Charts `BarChart` with `layout="horizontal"` and client-side count aggregation. |
| DASH-02 | User sees quick stats (total, response rate, interview rate) | Logic verified in `ApplicationStats.tsx`. Response rate tracks `respondedAt`. |
| DASH-03 | User sees recent activity feed | Combined RTK Query timeline pattern using `useMemo` to sort mixed entities. |
| DASH-04 | User sees upcoming interviews widget | Filter `getInterviews` data for `scheduledDate > now`, sort ASC, limit 3. |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @mui/x-charts | 8.27.0 | Data visualization | Already in project; consistent with MUI. |
| @reduxjs/toolkit | 2.11.2 | State management | Project standard for data fetching (RTK Query). |
| dayjs | 1.11.19 | Date manipulation | Standard for activity feed sorting and interview filtering. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|--------------|
| @mui/material | 7.3.8 | UI Components | For cards, lists, and layout. |
| @mui/icons-material | 7.3.8 | Visual cues | Iconography for stat cards and feed items. |

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/dashboard/
├── components/
│   ├── ApplicationOverview.tsx  # Horizontal bar + counts
│   ├── QuickStats.tsx           # Stat cards
│   ├── RecentActivityFeed.tsx   # Mixed timeline
│   └── UpcomingInterviews.tsx   # Top 3 future interviews
├── hooks/
│   ├── useDashboardMetrics.ts   # Aggregation logic
│   └── useRecentActivity.ts     # Mixed data merging logic
└── types.ts                     # Activity feed item types
```

### Pattern 1: Combined Timeline (Activity Feed)
**What:** Merging two disparate RTK Query result sets into a single sorted array.
**When to use:** Recent Activity Feed.
**Example:**
```typescript
const { data: apps } = useGetApplicationsQuery();
const { data: interviews } = useGetInterviewsQuery();

const activity = useMemo(() => {
  const merged = [
    ...(apps?.map(a => ({ id: a.id, type: 'APP', date: a.updatedAt, ... })) || []),
    ...(interviews?.map(i => ({ id: i.id, type: 'INT', date: i.updatedAt, ... })) || [])
  ];
  return merged.sort((a, b) => dayjs(b.date).diff(dayjs(a.date))).slice(0, 10);
}, [apps, interviews]);
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Charts | Custom SVG bars | `BarChart` from `@mui/x-charts` | Handles responsiveness, tooltips, and layouts (horizontal). |
| Date Formatting | `Intl.DateTimeFormat` | `dayjs` | Consistent relative time ("2 days ago") and sorting. |
| Multi-query coordination | Custom `useEffect` | RTK Query combined loading states | RTK Query handles caching and parallel fetching automatically. |

## Common Pitfalls

### Pitfall 1: Metric Inconsistency
**What goes wrong:** Dashboard metrics don't match the dedicated StatsPage.
**How to avoid:** Shared selectors or aggregation functions. Reuse the logic from `ApplicationStats.tsx`.

### Pitfall 2: Bar Chart Label Overflow
**What goes wrong:** Stage names (e.g., "INTERVIEW") cut off on the y-axis of horizontal charts.
**How to avoid:** Set a generous `left` margin in the MUI X Charts configuration: `<BarChart margin={{ left: 100 }} ... />`.

## Code Examples

### Horizontal Bar Chart Configuration
```tsx
// Source: MUI X Charts Documentation
<BarChart
  dataset={dataset}
  layout="horizontal"
  yAxis={[{ scaleType: 'band', dataKey: 'stage' }]}
  series={[{ dataKey: 'count', label: 'Applications' }]}
  height={300}
  margin={{ left: 100 }}
  colors={['#2196f3']} // Use stage colors mapping
/>
```

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.0.18 |
| Config file | `client/vitest.config.ts` |
| Quick run command | `cd client && npm run test:run -- <target>` |
| Full suite command | `npm run lint:ci && npm run test:ci` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| DASH-01 | Aggregates stage counts correctly and prepares stage distribution data | unit | `cd client && npm run test:run -- useDashboardMetrics` | ❌ Wave 0 |
| DASH-02 | Calculates total applications, response rate, and interview rate from shared dashboard metrics | unit | `cd client && npm run test:run -- useDashboardMetrics` | ❌ Wave 0 |
| DASH-03 | Merges and sorts mixed activity correctly | unit | `cd client && npm run test:run -- useRecentActivity` | ❌ Wave 0 |
| DASH-04 | Filters future interviews, sorts ascending, and limits results to the next 3 | unit | `cd client && npm run test:run -- useUpcomingInterviews` | ❌ Wave 0 |

### Wave 0 Gaps
- [ ] `client/src/features/dashboard/hooks/__tests__/useDashboardMetrics.test.ts`
- [ ] `client/src/features/dashboard/hooks/__tests__/useRecentActivity.test.ts`
- [ ] `client/src/features/dashboard/hooks/__tests__/useUpcomingInterviews.test.ts`

## Sources

### Primary (HIGH confidence)
- `@mui/x-charts` docs: Horizontal layout verification.
- `client/src/features/applications/components/ApplicationStats.tsx`: Existing logic for response rate.
- `client/src/features/interviews/interviewsApi.ts`: Outcome normalization ('PENDING').

### Tertiary (LOW confidence)
- Activity feed performance: If 1000s of records exist, client-side sorting might lag. Recommendation: Use `slice(0, 50)` before sorting if necessary.
