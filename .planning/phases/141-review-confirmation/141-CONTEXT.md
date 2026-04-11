# Phase 141: Review & Confirmation - Context

**Gathered:** 2026-03-27
**Status:** Ready for planning

<domain>
## Phase Boundary

After confirming Quick Setup selections, the user sees a confirmation summary, has a 30-second undo window, and lands on the Review & Export step. The streamlined flow has maximum 3 steps: Quick Setup → (optional Cover Letter step) → Review & Export.

**Deliverables:**
- Confirmation modal showing: selected skill count, bullet count, project count, cover letter status (REV-01)
- 30-second undo window triggered on confirmation (REV-02)
- User lands on Review & Export step after confirmation (REV-03)
- Maximum 3 steps in streamlined flow (NAV-01)
- No separate Experience/Projects/Skills steps (NAV-02)
- Contact Header pre-filled from profile (NAV-03 — already done in Phase 137)
- WorkflowProgressRail hidden in streamlined mode

</domain>

<decisions>
## Implementation Decisions

### Confirmation Modal
- **D-01:** Clicking "Start Building" in QuickSetupShell opens a confirmation modal — does NOT immediately navigate
- **D-02:** Modal displays summary: selected skill count, bullet count, project count, cover letter status (REV-01)
- **D-03:** Modal has two actions: "Confirm" (primary) and "Go Back" (secondary)
- **D-04:** "Confirm" dispatches `setDraft(preconfiguredDraft)` + `setStep('review-export')` and closes modal
- **D-05:** "Go Back" closes modal, returns user to Quick Setup with selections intact
- **D-06:** 30-second undo window begins on "Confirm" click (REV-02)

### 30-Second Undo Window
- **D-07:** On "Confirm", snapshot current QuickSetup selections before dispatching configured draft
- **D-08:** Undo state stored in Redux: `quickSetupSnapshot` + `undoExpiresAt` (timestamp)
- **D-09:** "Undo Quick Setup" button appears in top-right corner of ReviewExportStep (unobtrusive but visible)
- **D-10:** Undo button only visible during 30-second window — auto-hides after expiry
- **D-11:** Clicking "Undo" restores snapshot, dispatches `setStep('quick-setup')`, clears snapshot
- **D-12:** After 30s, snapshot auto-clears from Redux (no user action needed)
- **D-13:** 30-second timer is explicit — no silent expiration UX, countdown visible

### Streamlined Navigation (NAV-01, NAV-02)
- **D-14:** WorkflowProgressRail hidden entirely when in streamlined mode (no resumeId — new resume flow)
- **D-15:** No separate Experience, Projects, or Skills steps in streamlined flow — all content selection happens in Quick Setup
- **D-16:** Organize step (Phase 139) sits between Quick Setup and Cover Letter: Quick Setup → Organize → [Cover Letter if enabled] → Review & Export
- **D-17:** Cover Letter step placement: after Organize, before Review & Export (per Phase 139 D-08)

### Integration with Existing Code
- **D-18:** `QuickSetupShell.tsx` `handleStartBuilding` modified to open confirmation modal instead of direct dispatch
- **D-19:** `BuildResumeWorkflow.tsx` receives streamlined step flow — `WorkflowProgressRail` conditionally hidden
- **D-20:** `ReviewExportStep` extended to show "Undo Quick Setup" button when undo snapshot exists in Redux

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase 140 (Smart Defaults Integration)
- `.planning/phases/140-smart-defaults-integration/140-CONTEXT.md` — smart defaults wiring, handleStartBuilding flow
- `client/src/features/resumes/components/build-resume/QuickSetupShell.tsx` — existing handleStartBuilding (lines 111-168) to be modified

### Phase 139 (Auto-Organize)
- `.planning/phases/139-auto-organize/139-CONTEXT.md` — D-08: Organize step placement, Cover Letter step order
- `client/src/features/resumes/components/build-resume/steps/OrganizeSectionsStep.tsx` — existing organize step

### Phase 138 (Inline Deselection)
- `.planning/phases/138-inline-deselection/138-CONTEXT.md` — D-10: Review & Confirmation deferred to Phase 141

### Phase 137 (Quick Setup Shell)
- `.planning/phases/137-quick-setup-shell/137-CONTEXT.md` — QuickSetupShell structure, preconfiguredDraft shape, handleStartBuilding

### Requirements & State
- `.planning/ROADMAP.md` §Phase 141 — success criteria for REV-01, REV-02, REV-03, NAV-01, NAV-02
- `.planning/REQUIREMENTS.md` §[REV] Review & Confirmation + §[NAV] Navigation Flow — requirement text
- `.planning/STATE.md` §v4.6 decisions — 30-second undo window

### Code References
- `client/src/features/resumes/components/build-resume/QuickSetupShell.tsx` — to be modified: modal instead of direct navigation
- `client/src/features/resumes/components/build-resume/steps/ReviewExportStep.tsx` — add undo button
- `client/src/features/resumes/components/build-resume/WorkflowProgressRail.tsx` — conditionally hidden
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` — STAGES array, conditional rail rendering
- `client/src/features/resumes/redux/builderSlice.ts` — existing Redux state for undo snapshot
- `client/src/features/resumes/hooks/useResumeBuilderDraft.ts` — draft actions

</canonical_refs>

<codebase_context>
## Existing Code Insights

### Reusable Assets
- `ReviewExportStep` already shows "Evidence Summary" with selectedBulletCount, selectedSkillCount, selectedProjectCount — to be reused/extended
- `MUI Alert` component — existing pattern for info banners
- `MUI Dialog` — existing modal pattern (see AiRewriteDialog, BulletForm)
- Redux builderSlice — existing state management to extend with undo snapshot

### Established Patterns
- Modals: MUI Dialog with DialogTitle, DialogContent, DialogActions (per AiRewriteDialog.tsx)
- Undo/confirm: Snackbar + explicit action button pattern
- Corner button: small Typography-based text button (see existing TextButton patterns)

### Integration Points
- QuickSetupShell: handleStartBuilding intercepts with modal instead of direct dispatch
- ReviewExportStep: receives and displays undo affordance
- BuildResumeWorkflow: conditional rendering of WorkflowProgressRail
- Redux builderSlice: add quickSetupSnapshot state

</codebase_context>

<specifics>
## Specific Ideas

- Modal should feel lightweight — summary counts only, no preview of resume
- Undo button text: "Undo Quick Setup" — clear action name
- Undo button styled as subtle text button (secondary color), positioned top-right corner of ReviewExport step
- Confirmation modal shows: "X skills, Y bullets, Z projects, Cover Letter: [Enabled/Disabled]"

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 141-review-confirmation*
*Context gathered: 2026-03-27*
