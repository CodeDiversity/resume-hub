# Phase 61: Core Application Management - Context

**Gathered:** 2026-03-08
**Status:** Ready for planning

<domain>
## Phase Boundary

View and manage job applications in Kanban and list formats with full CRUD operations. This includes:
- Kanban board with 5 stages (Applied, Interview, Offer, Rejected, Ghosted)
- Drag-and-drop between stages to update status
- List view with tabular layout
- Create/Edit/Delete applications
- Fixed 5 stages (no custom stages)

Search, filter, stats, and quick actions are separate phases.

</domain>

<decisions>
## Implementation Decisions

### Drag-drop Fix
- Use `useDroppable` wrapper on each Kanban column with stage as ID
- Fixes the broken drop zone detection (current code assumes `over.id` equals stage name, but it's the closest card ID)
- Implement optimistic UI updates: update local state immediately, then sync with server

### List View Columns
- Display 4 columns: Job Title, Company, Stage, Date Applied
- Sort by Date Applied (newest first) by default

### Form Fields
- Keep existing form as-is: Job (select), Resume (select), Stage (select), Applied Date, Notes
- All fields already implemented in ApplicationForm.tsx

### Add Button Visibility
- Current FAB (bottom-right) is not intuitive
- Replace with prominent "Add Application" button in the header, next to the view toggle
- Keep FAB as secondary option or remove entirely

</decisions>

<specifics>
## Specific Ideas

- "I want the drag to feel snappy — update immediately when dropped"
- "List should be compact and scannable"
- "Empty state should guide users to add their first application"

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `ApplicationKanban.tsx` — Exists, needs drop zone fix
- `ApplicationList.tsx` — Exists, needs column configuration
- `ApplicationForm.tsx` — Exists, fully functional
- `applicationsApi.ts` — RTK Query hooks for CRUD operations

### Established Patterns
- RTK Query for data fetching (`useGetApplicationsQuery`, etc.)
- MUI v7 for UI components (Card, Dialog, Select, etc.)
- @dnd-kit for drag-and-drop (needs fix)
- Redux dispatch for snackbar notifications

### Integration Points
- ApplicationsPage.tsx orchestrates all components
- View toggle between kanban/list stored in local state
- Form dialog managed by ApplicationsPage

</code_context>

<deferred>
## Deferred Ideas

- Search and filtering — Phase 62
- Stats dashboard — Phase 63
- Quick stage-change buttons on cards — Phase 64
- Custom stages — explicitly out of scope per PROJECT.md

</deferred>

---

*Phase: 61-core-application-management*
*Context gathered: 2026-03-08*
