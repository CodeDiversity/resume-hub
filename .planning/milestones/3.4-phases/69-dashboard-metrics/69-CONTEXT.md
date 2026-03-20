# Phase 69: Dashboard Metrics - Context

**Gathered:** 2026-03-10
**Status:** Ready for planning

<domain>
## Phase Boundary

Extend the existing `/dashboard` experience so users can see application metrics, quick stats, a recent activity feed, and upcoming interviews without creating a separate dashboard surface for this phase. This phase covers the dashboard metrics experience only. Resume edit/delete flows remain Phase 70.

</domain>

<decisions>
## Implementation Decisions

### Dashboard composition
- Extend the existing dashboard page instead of creating a new page for Phase 69.
- Metrics should lead the page and resume-sharing management should remain lower on the dashboard.
- The overall page should feel like a unified, roomy progress tracker rather than a dense utility console.
- On mobile, users should see the metrics summary before the resume management list.

### Application overview
- Show stage counts with both exact numbers and a compact visual distribution.
- Use a horizontal bar chart alongside count-based stage presentation.
- Keep per-stage detail to stage name plus count only; no extra percentages or helper copy in the primary overview.
- Use the established stage colors as the main visual cue.
- If the user has no applications yet, show an encouraging empty state rather than hiding the widget.

### Quick stats
- Keep the quick stats area optimized for fast scanning, consistent with the dashboard-first composition.
- Show total applications, response rate, and interview rate as the key high-level metrics for this phase.
- Use the existing card-based stat language rather than introducing a second visual system.

### Recent activity feed
- Show a single mixed feed containing both application activity and interview activity.
- Display the 10 most recent items in strict reverse-chronological order.
- Each activity row should be compact: one clear summary line plus timestamp.
- Feed items should be clickable and take the user to the most relevant existing record context.
- If there is no activity yet, show a friendly placeholder instead of hiding the section.

### Upcoming interviews
- Show only scheduled interviews that are in the future.
- Limit the widget to the next 3 interviews, sorted soonest first.
- Each row should show essentials only: company, related role/application, interview type, and scheduled date/time.
- Interview rows should open the relevant existing application/interview context when selected.
- If there are no upcoming interviews, keep the panel visible with an encouraging empty state.

### Claude's Discretion
- Exact spacing, typography, and responsive breakpoints within the roomy dashboard direction
- Exact composition of the metric grid and how the chart and counts share space
- Exact wording for empty states, so long as they stay encouraging and concise
- Exact iconography and visual polish for cards, feed rows, and interview items

</decisions>

<specifics>
## Specific Ideas

- The dashboard should feel like a personal job-search command center focused on momentum and visibility.
- The application overview should combine raw counts with a simple horizontal distribution chart, not an abstract chart-first treatment.
- The recent activity feed should feel alive but lightweight, more like a clean timeline than a dense audit log.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/pages/Dashboard.tsx`: Existing dashboard route and current resume-sharing surface that Phase 69 should extend rather than replace with a new route.
- `client/src/pages/StatsPage.tsx`: Existing page that already composes `ApplicationStats` and `InterviewStats`, useful as a reference for dashboard metric composition.
- `client/src/features/applications/components/ApplicationStats.tsx`: Existing card-based application metrics component and stage color language.
- `client/src/features/interviews/components/InterviewStats.tsx`: Existing interview stat-card pattern and interview metric vocabulary.
- `client/src/features/applications/applicationsApi.ts`: `useGetApplicationsQuery` provides the application data needed for client-side aggregation.
- `client/src/features/interviews/interviewsApi.ts`: `useGetInterviewsQuery` provides interview data and already normalizes pending outcomes for dashboard use.

### Established Patterns
- v3.5 decisions already locked in state: client-side aggregation only, reuse MUI X Charts, and extend `Dashboard.tsx` instead of creating another page.
- Card-based metrics with icon-plus-value presentation are already established in application and interview stats.
- Existing stage colors are stable across the applications experience and should remain the main stage cue here.
- The app already prefers dashboard summaries that are readable at a glance rather than data-dense admin tables.

### Integration Points
- Phase 69 should merge or adapt the current `Dashboard.tsx` and the existing stats patterns instead of adding another destination.
- Recent activity needs to combine application and interview records into one dashboard-friendly chronology.
- Upcoming interviews should connect to the existing interview/application navigation model rather than inventing a new workflow in this phase.

</code_context>

<deferred>
## Deferred Ideas

- Funnel visualization beyond the simple stage overview remains out of scope for this phase.
- Time-in-stage metrics remain deferred to a future advanced dashboard phase.
- Public resume analytics and recommendation-style dashboard guidance remain out of scope.

</deferred>

---

*Phase: 69-dashboard-metrics*
*Context gathered: 2026-03-10*
