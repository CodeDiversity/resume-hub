# Phase 67: Application Detail Integration - Context

**Gathered:** 2026-03-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Display interview rounds on application cards and show interview count indicators. Users can view interview list and add new rounds from the application card. Builds on Phase 66 InterviewModal and InterviewCard components.

</domain>

<decisions>
## Implementation Decisions

### Card Indicators
- **Badge style:** Count badge (circular, shows number like "3")
- **Badge position:** Top-right corner of application card
- **Badge click:** Opens InterviewModal
- **Zero handling:** Hide badge when count is 0

### Interview List Format
- **Display format:** Stacked cards (reuses InterviewCard from Phase 66)
- **Sort order:** Newest first (matches Phase 65 API default)
- **Long lists:** Scroll container within modal
- **Header:** No header/summary, just cards

### Detail View Location
- **Container:** InterviewModal (built in Phase 66)
- **Layout:** List above the form
- **Modal header:** Job title + company (e.g., "Interviews for Senior Engineer at Acme")
- **Close behavior:** Standard (X button + click outside)

### Empty State
- **When no interviews:** Show "No interviews scheduled yet" message + Add Interview button
- **Card indicator:** Hide interview section when empty, show button only

</decisions>

<specifics>
## Specific Ideas

- Reuse existing InterviewCard component from Phase 66
- Keep modal pattern consistent with ApplicationForm
- Badge should be visible but not prominent until user hovers

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- InterviewCard.tsx: Already shows round number, type icon/label, interviewer, date, outcome badge
- InterviewModal.tsx: Already has modal structure with form
- ApplicationKanban.tsx: Has ApplicationCard with stage indicator pattern
- Chip component: Can use for count badge

### Established Patterns
- Modal dialogs for create/edit (ApplicationForm pattern)
- Card-based display for list items
- Outcome colors: Pending=yellow, Passed=green, Failed=red, Withdrawn=gray (from Phase 66)

### Integration Points
- Interview count badge integrates into ApplicationKanban.tsx ApplicationCard
- Interview list renders in existing InterviewModal
- API: GET /applications/:id/interviews (from Phase 65)

</code_context>

<deferred>
## Deferred Ideas

- Application detail page (separate route) — future phase
- Stats dashboard showing interview success rates — Phase 68

</deferred>

---

*Phase: 67-application-detail-integration*
*Context gathered: 2026-03-09*
