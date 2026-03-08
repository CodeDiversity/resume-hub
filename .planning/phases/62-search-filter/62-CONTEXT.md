# Phase 62: Search & Filter - Context

**Gathered:** 2026-03-08
**Status:** Ready for planning

<domain>
## Phase Boundary

Add search and filter functionality for the Applications feature. Users can search by job title, search by company name, and filter by stage. The solution must work identically in both Kanban and List views and persist when switching between views.

</domain>

<decisions>
## Implementation Decisions

### Search UI Placement
- Search and filter controls appear in a header bar at the top of the page, above both Kanban and List views
- Consistent with other pages in the application

### Search Behavior
- Instant filtering as user types (no debounce)
- Provides immediate feedback

### Filter Persistence
- Filters persist when switching between Kanban and List views
- Single filter state in ApplicationsPage, passed to both views

### Empty State
- Show custom empty message: "No applications match your search"
- Include a "Clear filters" button to reset search and filters

### Claude's Discretion
- Exact styling of the filter bar (spacing, colors, typography)
- Implementation of debounce if performance issues arise
- Error handling for edge cases

</decisions>

<specifics>
## Specific Ideas

- Filter bar should be visually distinct from the Add Application button
- Search should match both job title AND company name (case-insensitive)
- Stage filter should have "All Stages" as the default option

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- STAGES constant: Already defined in ApplicationForm.tsx and ApplicationKanban.tsx - reuse this
- getStageColor function: Exists in ApplicationList.tsx - reuse for stage filter display
- MUI TextField and Select: Already used in codebase - follow existing patterns

### Established Patterns
- View toggle uses ToggleButtonGroup in ApplicationsPage
- Filter state should follow same pattern: useState in ApplicationsPage, passed as props

### Integration Points
- Filter state lives in ApplicationsPage.tsx
- Filter bar component goes between the header (title + Add button + view toggle) and the Kanban/List view
- Filtered applications array passed to both ApplicationKanban and ApplicationList components

</code_context>

<deferred>
## Deferred Ideas

- URL persistence for filters — could be added as future enhancement if users want shareable filtered views
- Advanced search (by date, notes, etc.) — belongs in future phase if needed

</deferred>

---

*Phase: 62-search-filter*
*Context gathered: 2026-03-08*
