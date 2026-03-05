# Phase 1: Reimagine build resume page UX/UI to make the workflow intuitive - Context

**Gathered:** 2026-03-03
**Status:** Ready for planning

<domain>
## Phase Boundary

Redesign the Build Resume experience so the workflow is intuitive while preserving existing capabilities (job targeting, bullet/work-history selection, section ordering/visibility, preview, export, and save). This phase clarifies how the current capabilities should be presented and controlled, not new capability scope.

</domain>

<decisions>
## Implementation Decisions

### Workflow structure
- Use a guided 3-stage flow in a single page:
  - Select Content
  - Organize Sections
  - Review & Export
- Navigation is linear by default (`Next`/`Back`) with optional jump to completed steps.
- Keep progress visible with a sticky progress rail that includes step status and key counts.

### Selection interaction model
- For new resumes, preselect linked Work History bullets by default (speed-first default).
- Job-level checkbox in Work History selects/deselects all bullets for that job, with indeterminate state support.
- Hiding a Work History job auto-deselects its bullets from active resume selection.
- General bullet browsing remains global (all bullets) with filters, not hard-scoped to a single job.

### Section organization and visibility
- Canonical label for employment entries is `Work History` across builder, preview, and PDF.
- Preserve reorder controls for both top-level sections and Work History jobs.
- Support both global section visibility and per-job visibility for Work History.
- Hidden sections/jobs are excluded from both Preview and PDF output.

### Review/export and save feedback
- Use a dedicated review step as the primary review surface.
- Enforce exact Preview/PDF content parity via shared mapping/model expectations.
- On save failure, show inline actionable error with retry while preserving draft state.
- Export action should run after a successful save to reduce stale-output mismatch risk.

### Claude's Discretion
- Exact visual treatment of stepper and sticky progress rail (layout, spacing, iconography).
- Specific filter UI for bullet browsing (chips, tabs, search ordering).
- Final wording of helper text and empty states.
- Detailed retry/backoff behavior as long as inline error + retry UX is preserved.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/features/resumes/components/ResumeBuilder.tsx`: Existing data wiring, selection handlers, section reorder/visibility logic, preview/export/save controls.
- `client/src/features/resumes/components/WorkHistorySelector.tsx`: Existing job accordion, per-job visibility toggle, and `@dnd-kit` reorder model.
- `client/src/features/resumes/components/ResumePreview.tsx` and `ResumePDF.tsx`: Existing render surfaces that must stay in parity.
- `client/src/pages/BuildResumePage.tsx`: Route-level page shell and breadcrumbs for the flow entrypoint.

### Established Patterns
- MUI-based component composition and styling (`Paper`, `Accordion`, `Grid`, `Dialog`, `Alert`, `Skeleton`).
- Drag-and-drop via `@dnd-kit` for ordering interactions.
- RTK Query for core resume/jobs/bullets APIs plus service-layer fetches for section data.
- Snackbar success feedback pattern via `uiSlice`.

### Integration Points
- Keep route surface at current Build Resume entry while introducing staged flow inside resume feature components.
- Preserve backend contract alignment for section payloads in `server/src/resumes/resumes.dto.ts` and `client/src/services/resumes.ts`.
- Ensure parity path remains aligned between on-screen preview and exported PDF pipeline.

</code_context>

<specifics>
## Specific Ideas

- Keep the redesign in one route to limit migration risk, but use guided staged interaction to reduce cognitive load.
- Carry forward Phase 28 selector-independence expectations and Phase 29 Preview/PDF parity expectations as non-regression constraints.
- Use `Select Content -> Organize Sections -> Review & Export` as the canonical stage naming.

</specifics>

<deferred>
## Deferred Ideas

None - discussion stayed within phase scope.

</deferred>

---

*Phase: 01-reimagine-build-resume-page-ux-ui-to-make-the-workflow-intuitive*
*Context gathered: 2026-03-03*
