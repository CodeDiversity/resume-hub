# Phase 32: In-Flow Bullet Creation in Build Resume - Context

**Gathered:** 2026-03-03
**Status:** Ready for planning

<domain>
## Phase Boundary

Enable users to create new bullets directly inside Build Resume Select Content, use them immediately in selection lists without leaving the workflow, and optionally associate them to work-history entries during the same flow.

</domain>

<decisions>
## Implementation Decisions

### Entry point and creation surface
- Add a primary in-flow creation trigger in Select Content above the Work History selector area.
- Opening the trigger launches a modal dialog (not inline expansion or side drawer).
- While the dialog is open, step navigation is temporarily disabled to prevent mid-creation context switching.
- Closing/canceling with unsaved edits requires a discard confirmation.

### Post-create selection behavior
- Newly created bullet is auto-selected after successful save.
- After save, UI opens the associated job and highlights the new bullet row for immediate confirmation.
- If linked to multiple jobs, focus lands on one primary associated job and feedback indicates additional links count.
- The existing Target Job dropdown value remains unchanged after successful creation.

### Work-history association behavior
- Association UI in the dialog uses a multi-select job picker.
- No work-history entries are preselected by default.
- Association remains optional (user can save an unlinked bullet).
- Success feedback is one consolidated message that includes association/link count.

### Cancel and failure behavior
- Validation appears on blur and on submit.
- If creation fails, keep the dialog open with entered data retained for retry.
- Failures show both an inline dialog banner and global snackbar feedback.
- If bullet creation succeeds but some links fail, keep the bullet and show explicit partial-success messaging with retry guidance.

### Claude's Discretion
- Final microcopy for trigger label, dialog title/subtitle, confirmation text, and partial-success wording.
- Exact highlight styling and highlight timeout duration for the newly created bullet row.
- Exact ordering/prioritization rule for the "primary associated job" when multiple jobs are linked.

</decisions>

<specifics>
## Specific Ideas

- The flow should feel continuous inside Build Resume, with no route change to Bullet Library or Add Bullet page.
- Immediate confidence is important: users should see the created bullet in context right away, not just a background success state.
- Avoid implicit associations by default; linking should be explicit unless the user chooses jobs.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/features/bullets/components/BulletForm.tsx`: Existing modal form already supports text/strength/tags and optional work-history multi-select.
- `client/src/features/bullets/components/BulletLibrary.tsx`: Proven create + link/unlink association sequence and snackbar success pattern.
- `client/src/features/bullets/bulletsApi.ts`: `createBullet` mutation already invalidates `Bullet` tags for list refresh semantics.
- `client/src/features/resumes/components/build-resume/steps/SelectContentStep.tsx`: Current Select Content surface where in-flow trigger should be introduced.
- `client/src/features/resumes/components/WorkHistorySelector.tsx`: Existing accordion UI where new bullet should be revealed and highlighted.

### Established Patterns
- Build Resume is a single-route, multi-step workflow (`BuildResumeWorkflow.tsx`) with local draft state and step gating.
- Work history data is loaded via `getWorkHistoryList()` service calls inside both workflow and selector components.
- Existing UX semantics from prior phases include global snackbar feedback and themed selected/focus states.

### Integration Points
- In-flow create action should be orchestrated in `BuildResumeWorkflow.tsx` and surfaced in `SelectContentStep.tsx`.
- Post-create visibility requires refreshing/patching work-history bullet data used by `WorkHistorySelector` and workflow-level selected bullet state.
- Association linking uses existing work-history link endpoints (`/work-history/:id/bullets/:bulletId`) already wrapped in services/API layer.

</code_context>

<deferred>
## Deferred Ideas

- Full save/export success-error reliability across Build Resume remains Phase 33 scope.
- Any new navigation shortcuts, global quick-add patterns, or cross-page creation surfaces are outside Phase 32.

</deferred>

---

*Phase: 32-in-flow-bullet-creation-in-build-resume*
*Context gathered: 2026-03-03*
