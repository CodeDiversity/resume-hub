# Phase 68: Stats Dashboard - Context

**Gathered:** 2026-03-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Display interview performance metrics on a dedicated /stats page, showing total interviews, conversion rate, and outcome breakdown. Combines with existing application stats in a unified dashboard. Builds on Phase 67 InterviewCard and outcome badges.

</domain>

<decisions>
## Implementation Decisions

### Dashboard Location
- **Route:** New `/stats` page (not in ApplicationsPage)
- **Content:** Combined view showing both application stats and interview stats
- **Layout:** All metrics on single page, ApplicationStats at top, InterviewStats below

### Metrics Shown
- **INSTATS-01 (Total Interviews):** Count of all interviews conducted
- **INSTATS-02 (Conversion Rate):** Passed / (Passed + Failed + Withdrawn) as percentage
- **INSTATS-03 (Outcome Breakdown):** All outcomes shown separately:
  - Pending count (yellow badge)
  - Passed count (green badge)
  - Failed count (red badge)
  - Withdrawn count (gray badge)

### Pending Handling
- **Conversion calculation:** Exclude PENDING from denominator
- **Empty state:** Show "N/A" when no completed interviews exist (only pending)
- **Display:** PENDING shown in own stat card, separate from conversion rate

### Data Source
- **API:** New global endpoint `GET /interviews` (not nested under applications)
- **Response:** Stats-optimized (id, type, outcome, scheduledAt) — Claude's discretion on exact shape

### Claude's Discretion
- Exact response shape for GET /interviews endpoint
- Stat card layout and spacing
- Icon choices for each stat

</decisions>

<specifics>
## Specific Ideas

- Combine with existing ApplicationStats on /stats page
- Keep card-based layout consistent with Phase 63 ApplicationStats
- Use same color coding as Phase 66 outcome badges

</specifics>

\code_context
## Existing Code Insights

### Reusable Assets
- ApplicationStats.tsx: Card-based layout with icons, can serve as pattern for InterviewStats
- Interview types and outcomes already defined (InterviewType, InterviewOutcome enum)
- Outcome badge colors: Pending=yellow, Passed=green, Failed=red, Withdrawn=gray

### Established Patterns
- Card-based stats with left border color (from ApplicationStats)
- Grid layout: 4 columns on desktop, 2 on tablet, 1 on mobile
- Icons for each stat (from MUI icons)

### Integration Points
- New GET /interviews endpoint in server/src/interviews/
- InterviewStats component in client/src/features/interviews/components/
- /stats route in client/src/App.tsx routes

</code_context>

<deferred>
## Deferred Ideas

- None — all discussion stayed within phase scope

</deferred>

---

*Phase: 68-stats-dashboard*
*Context gathered: 2026-03-09*
