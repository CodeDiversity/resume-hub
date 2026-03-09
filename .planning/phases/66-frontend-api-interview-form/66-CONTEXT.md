# Phase 66: Frontend API & Interview Form - Context

**Gathered:** 2026-03-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Add UI forms for creating and editing interview rounds. Users can add new interviews from the Applications page (Interview stage) via a modal dialog, view existing interviews as a card list, and edit them. This is the frontend integration — backend API already exists from Phase 65.

</domain>

<decisions>
## Implementation Decisions

### Form Location
- **Modal dialog** — Same pattern as ApplicationForm in ApplicationsPage
- Opens when user clicks "Add Interview" button on application in Interview stage
- Modal shows interview card list + add/edit form

### Display Format
- **Card list** — Each interview is a card showing:
  - Round number (auto-assigned)
  - Interview type (icon + label)
  - Interviewer name
  - Scheduled date/time
  - Outcome badge (Pending: yellow, Passed: green, Failed: red, Withdrawn: gray)
- Cards are stacked vertically, scrollable if many interviews

### Date/Time Picker
- **MUI DateTimePicker** — Calendar popup with time selection
- Consistent with MUI design system already in use
- Shows date and time together

### Form Fields
- Interview type: dropdown enum (PHONE, VIDEO, ONSITE, TECHNICAL, BEHAVIORAL, PANEL)
- Interviewer name: text input (required)
- Interviewer email: text input (optional)
- Scheduled date/time: MUI DateTimePicker (required)
- Notes: textarea (optional)
- Outcome: dropdown enum (PENDING, PASSED, FAILED, WITHDRAWN) — shown when editing

### Interaction Patterns
- "Add Interview" button visible on application cards in Interview stage
- Click opens modal with empty form (add mode) or pre-filled form (edit mode)
- Save triggers optimistic update — interview appears immediately in list
- Cancel closes modal without saving

</decisions>

<specifics>
## Specific Ideas

- "Keep it simple — modal like the existing ApplicationForm"
- Interview cards should show outcome badge for quick scanning

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- ApplicationForm.tsx: Modal form pattern used in ApplicationsPage
- ApplicationKanban.tsx, ApplicationList.tsx: Card/list patterns for applications
- MUI components: Dialog, TextField, Select, DateTimePicker already available
- RTK Query hooks: useGetApplicationsQuery pattern for interviews

### Established Patterns
- Modal dialogs for create/edit (ApplicationForm pattern)
- Card-based display for list items
- RTK Query for data fetching with optimistic updates
- Redux snackbar for success/error feedback

### Integration Points
- New interview form component integrates into ApplicationsPage
- API endpoints: GET/POST/PATCH /applications/:id/interviews
- Interview cards render within the modal, above or below form

</code_context>

<deferred>
## Deferred Ideas

- Application detail page (Phase 67) — separate route for full application view
- Interview indicators on application cards (Phase 67) — show count, outcome badges

</deferred>

---

*Phase: 66-frontend-api-interview-form*
*Context gathered: 2026-03-09*
