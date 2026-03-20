# Phase 70: Resume Management - Context

**Gathered:** 2026-03-10
**Status:** Ready for planning

<domain>
## Phase Boundary

Complete the resume management lifecycle on the dashboard. Users can create, edit, and delete resumes, with clear visibility into how resumes are used across their applications. This phase covers the dashboard UI updates, the navigation to the edit flow, and the backend/database logic to handle resume deletion safely.

</domain>

<decisions>
## Implementation Decisions

### Dashboard Integration & Actions
- **Action Grouping:** Always show "Edit" and "Delete" icons in the resume list row, placed to the left of the existing "Public" toggle.
- **Creation Entry Point:** 
  - If no resumes exist: Show a centered "Empty State" with a large "Build Your First Resume" primary button.
  - If resumes exist: Show a "+ Build New" button in the Resume Management section header.
- **Metadata Display:** 
  - Show "Last modified" using relative time (e.g., "3 hours ago") below the resume name.
  - Show a "Targeting [Company]" clickable chip if the resume is linked to a specific job. Clicking it navigates to that Job's detail page.

### Deletion & Safety Experience
- **Mechanism:** Use a custom MUI Dialog (Modal) for the deletion confirmation flow.
- **Confirmation Rigor:** Use a standard "Delete" button with a **1-second "cooldown" timer** (disabled briefly) to prevent accidental double-clicks. No "type to confirm" text input required.
- **Impact Transparency:** The warning dialog must list the first 3 company names of linked applications plus a total count (e.g., "Google, Amazon, and 2 others").
- **The "Undo" Safety Net:** Show a "Resume Deleted — Undo" Snackbar for 5 seconds after a successful deletion.
- **Active Application Guardrail:** If a resume is linked to an application in a "critical" stage (Interview or Offer), display a high-priority Yellow Alert/Warning box within the deletion dialog.

### Usage Visibility
- **Usage Indicator:** Add a "Used in X apps" clickable badge next to the "Public" status in the list.
- **Interaction:** Clicking the usage badge should show a small popover list of the companies where the resume is used.

### Edit Flow & State
- **Navigation:** Use same-tab navigation to `/resumes/build?resume={id}`.
- **Return Path:** Ensure the "Dashboard" breadcrumb in the Build page is prominent.
- **State Handling:** If "Build New" is clicked but no job is selected, land on the "Personal Info" step with a clear prompt to "Select a Job" to enable tailoring features.

### Backend & Database
- **Prisma Schema:** Update the `Application` model to have a formal relationship with `Resume` using `onDelete: SetNull`. This automates the nullification of `resumeId` when a resume is deleted.
- **API:** Use the existing `DELETE /resumes/:id` endpoint but ensure it triggers the proper cascading nullification in the database.

</decisions>

<specifics>
## Specific Ideas

- The dashboard should transition from a "view-only" metrics surface to a "management-first" command center for resumes.
- The "Undo" snackbar should be the primary safety mechanism, allowing for a fast "Delete -> Oops -> Undo" workflow.
- Visual cues (chips and badges) should make the relationship between resumes and applications feel integrated rather than siloed.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/pages/Dashboard.tsx`: The primary surface to be updated for the Resume Management list and actions.
- `client/src/features/resumes/resumesApi.ts`: Provides the `deleteResume` mutation and `useGetResumesQuery`.
- `client/src/features/applications/applicationsApi.ts`: `useGetApplicationsQuery` provides the data needed to calculate usage counts and linked company names client-side for the UI.
- `client/src/pages/BuildResumePage.tsx`: Already handles the `resume` query parameter for editing.
- `client/src/features/resumes/hooks/useResumeBuilderDraft.ts`: Correctly initializes the Redux builder state from the `resume` prop.

### Integration Points
- **Prisma:** The `Application` model currently has a `resumeId: String?` but lacks the formal `@relation`. Adding this relation with `onDelete: SetNull` is a technical prerequisite for this phase.
- **Navigation:** The link between the dashboard list and the `BuildResumePage` is the primary flow.

</code_context>

<deferred>
## Deferred Ideas

- Bulk deletion of resumes (select multiple).
- Resume versioning or "duplicate" functionality.
- Drag-and-drop reordering of the resume list.
- Detailed "Analytics" per resume (e.g., view counts) beyond the simple "Used in X apps" metric.

</deferred>

---

*Phase: 70-resume-management*
*Context gathered: 2026-03-10*
