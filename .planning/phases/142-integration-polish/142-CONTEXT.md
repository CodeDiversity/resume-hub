# Phase 142: Integration & Polish - Context

**Gathered:** 2026-03-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Quick Setup is fully integrated with BuildResumeWorkflow. The Tailoring Panel remains accessible from Review & Export for job-specific adjustments. Edge cases around state persistence and "Start Fresh" are resolved.

**Deliverables:**
- One-click "Start Fresh" resets all Quick Setup selections to empty state (QS-07)
- Tailoring Panel accessible from Review & Export step when job is associated (INT-03)
- All selection state persists correctly through draft initialization to BuildResumeWorkflow

</domain>

<decisions>
## Implementation Decisions

### Start Fresh (QS-07)
- **D-01:** "Start Fresh" resets ALL Quick Setup state: job selection (null), resume name (''), and all section card selections (skillIds: [], projectIds: [], workHistoryBulletIds: [])
- **D-02:** No confirmation dialog — Start Fresh is a lightweight clear action, not destructive data deletion
- **D-03:** Button location: top-right corner of Quick Setup page header as a subtle text/secondary button
- **D-04:** Style: secondary/toned-down button so "Start Building" remains the clear CTA

### Tailoring Panel Integration (INT-03)
- **D-05:** Tailoring Panel button visibility: `draft.metadata.jobId !== null && draft.metadata.jobId !== undefined`
- **D-06:** Job context: `selectedJob` lookup uses `jobs.find(job => job.id === draft.metadata.jobId)` — RTK Query cache ensures jobs are available immediately after Quick Setup confirmation
- **D-07:** If job was deleted from database: `selectedJob` is undefined, Tailoring Panel button doesn't render — graceful degradation, no error

### State Persistence Through Draft Init
- **D-08:** Section card toggle states (skills, projects, work history bullets) are stored in `draft.selections` and flow through to BuildResumeWorkflow via `preconfiguredDraft.selections`
- **D-09:** Section visibility: `DEFAULT_SECTIONS` used on draft init, but section order/visibility toggled in Quick Setup IS preserved because Organize step (Phase 139) has already run inline in Quick Setup before confirmation
- **D-10:** Cover letter enabled state: `draft.coverLetter.enabled` stored in snapshot, restored on undo, re-applied on confirm

### Edge Cases
- **D-11:** Undo after confirmation: user returns to QuickSetupShell with `quickSetupSnapshot` state intact. Re-selecting a job re-triggers smart defaults (this is correct behavior — user may want different selections for a different job)
- **D-12:** Empty job flow: if user confirms Quick Setup without a job selected, no Tailoring Panel button shows. User can still manually add content on Review & Export. No special handling needed.
- **D-13:** Start Fresh during active undo window: clears snapshot too, user cannot undo past a Start Fresh action

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase 141 (Review & Confirmation)
- `.planning/phases/141-review-confirmation/141-CONTEXT.md` — D-01 through D-20, confirmation modal, undo snapshot, streamlined flow navigation
- `client/src/features/resumes/components/build-resume/QuickSetupConfirmationDialog.tsx` — confirmation dialog component
- `client/src/features/resumes/redux/builderSlice.ts` — `setQuickSetupSnapshot`, `setUndoExpiresAt` Redux actions

### Phase 140 (Smart Defaults Integration)
- `.planning/phases/140-smart-defaults-integration/140-CONTEXT.md` — D-01 through D-15, smart defaults wiring, job selection trigger

### Phase 139 (Auto-Organize)
- `.planning/phases/139-auto-organize/139-CONTEXT.md` — D-08: Organize step placement, section order handling

### Phase 138 (Inline Deselection)
- `.planning/phases/138-inline-deselection/138-CONTEXT.md` — SectionCard structure, toggle/expand UI, chip grid pattern

### Phase 137 (Quick Setup Shell)
- `.planning/phases/137-quick-setup-shell/137-CONTEXT.md` — QuickSetupShell structure, handleJobChange, handleConfirm flow

### Code References
- `client/src/features/resumes/components/build-resume/QuickSetupShell.tsx` — main component to modify (add Start Fresh button)
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` — TailoringPanel integration (lines 642-653 button, lines 842-858 TailoringPanel render)
- `client/src/features/resumes/components/build-resume/TailoringPanel.tsx` — existing TailoringPanel component
- `client/src/features/resumes/components/build-resume/QuickSetupConfirmationDialog.tsx` — existing confirmation dialog

### Requirements & State
- `.planning/ROADMAP.md` §Phase 142 — success criteria for QS-07, INT-03
- `.planning/REQUIREMENTS.md` §[QS] Quick Setup QS-07 + §[INT] Integration INT-03

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- QuickSetupShell already manages all the state that needs to be reset (selectedJobId, resumeName, draft.selections via actions)
- Redux `setQuickSetupSnapshot` / `setUndoExpiresAt` already exist for undo state
- TailoringPanel already exists with correct integration pattern in BuildResumeWorkflow

### Established Patterns
- Confirmation dialogs use MUI Dialog with DialogTitle, DialogContent, DialogActions
- Secondary actions in headers use text/toned-down buttons (see WorkflowProgressRail patterns)
- Undo snapshots stored in Redux builderSlice

### Integration Points
- QuickSetupShell: add Start Fresh handler that resets local state + calls action.setDraft(emptyDraft)
- BuildResumeWorkflow: existing TailoringPanel visibility condition already handles INT-03 correctly

</code_context>

<specifics>
## Specific Ideas

- Start Fresh button text: "Start Fresh" — clear, unambiguous
- Start Fresh button location: top-right, next to or below the page title, separate from the section cards
- Tailoring Panel button: "Tailoring Insights" (already in codebase) — keep existing label for consistency

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 142-integration-polish*
*Context gathered: 2026-03-27*
