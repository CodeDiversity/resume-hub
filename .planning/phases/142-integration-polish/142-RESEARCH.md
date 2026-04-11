# Phase 142: Integration & Polish - Research

**Researched:** 2026-03-27
**Domain:** React/TypeScript frontend integration, Redux state management, MUI component wiring
**Confidence:** HIGH

## Summary

Phase 142 is a small integration and polish phase with two requirements: QS-07 ("Start Fresh" button) and INT-03 (Tailoring Panel accessibility verification). QS-07 requires a single new button added to QuickSetupShell header plus one handler function. INT-03 is already implemented in BuildResumeWorkflow.tsx but needs verification. No new npm packages, no new patterns, no edge cases beyond what is already handled by existing code.

**Primary recommendation:** QS-07 is a single component modification in QuickSetupShell.tsx. INT-03 requires zero code changes -- just documentation that it was verified. Focus planning effort on test coverage for the Start Fresh handler.

## User Constraints (from CONTEXT.md)

### Locked Decisions

**Start Fresh (QS-07):**
- **D-01:** "Start Fresh" resets ALL Quick Setup state: job selection (null), resume name (''), and all section card selections (skillIds: [], projectIds: [], workHistoryBulletIds: [])
- **D-02:** No confirmation dialog -- Start Fresh is a lightweight clear action, not destructive data deletion
- **D-03:** Button location: top-right corner of Quick Setup page header as a subtle text/secondary button
- **D-04:** Style: secondary/toned-down button so "Start Building" remains the clear CTA

**Tailoring Panel Integration (INT-03):**
- **D-05:** Tailoring Panel button visibility: `draft.metadata.jobId !== null && draft.metadata.jobId !== undefined`
- **D-06:** Job context: `selectedJob` lookup uses `jobs.find(job => job.id === draft.metadata.jobId)` -- RTK Query cache ensures jobs are available immediately after Quick Setup confirmation
- **D-07:** If job was deleted from database: `selectedJob` is undefined, Tailoring Panel button doesn't render -- graceful degradation, no error

**State Persistence (D-08 through D-13):**
- **D-08:** Section card toggle states stored in `draft.selections` and flow through to BuildResumeWorkflow via `preconfiguredDraft.selections`
- **D-09:** Section visibility: `DEFAULT_SECTIONS` used on draft init, section order/visibility toggled in Quick Setup IS preserved
- **D-10:** Cover letter enabled state: `draft.coverLetter.enabled` stored in snapshot, restored on undo, re-applied on confirm
- **D-11:** Undo after confirmation: user returns to QuickSetupShell with `quickSetupSnapshot` state intact. Re-selecting a job re-triggers smart defaults (correct behavior)
- **D-12:** Empty job flow: if user confirms without a job selected, no Tailoring Panel button shows. No special handling needed.
- **D-13:** Start Fresh during active undo window: clears snapshot too, user cannot undo past a Start Fresh action

### Deferred Ideas (OUT OF SCOPE)

None -- discussion stayed within phase scope.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| QS-07 | One-click "Start Fresh" resets all selections to empty state | QuickSetupShell.tsx lines 35-54 show all state that needs resetting: selectedJobId, resumeName, draft.selections via actions |
| INT-03 | Tailoring Panel remains accessible from Review & Export step for job-specific adjustments | BuildResumeWorkflow.tsx line 642 (button) and line 842 (panel) -- already implemented with correct conditions |

## Standard Stack

No changes to standard stack. This phase uses existing project infrastructure only.

### Existing Stack (no changes)
| Library | Version | Purpose |
|---------|---------|---------|
| React | existing | UI framework |
| TypeScript | existing | Type safety |
| Redux Toolkit | existing | State management (builderSlice) |
| MUI | existing | UI components |
| Vitest | existing | Test framework |

**Installation:** No new packages needed.

## Architecture Patterns

### Project Structure
```
client/src/features/resumes/
├── components/build-resume/
│   ├── QuickSetupShell.tsx          -- MODIFY: add Start Fresh button + handler
│   ├── BuildResumeWorkflow.tsx       -- VERIFY: TailoringPanel visibility (already correct)
│   ├── TailoringPanel.tsx            -- Existing component, no changes
│   ├── QuickSetupConfirmationDialog.tsx -- Existing component, no changes
│   └── redux/builderSlice.ts        -- Already has clearQuickSetupSnapshot action
├── hooks/
│   └── useResumeBuilderDraft.ts      -- Existing hook, no changes
```

### Pattern 1: Start Fresh Handler
**What:** Reset all Quick Setup local and Redux state to empty/default
**When to use:** QS-07 implementation
**Implementation approach:**
```typescript
// QuickSetupShell.tsx -- new handler
const handleStartFresh = () => {
  setSelectedJobId(null);
  setResumeName('');
  actions.setSelectedSkillIds([]);
  actions.setSelectedProjectIds([]);
  actions.setWorkHistoryBulletIds([]);
  dispatch(clearQuickSetupSnapshot()); // clears undo snapshot per D-13
};
```

**Header layout change (D-03):** Wrap title row in Box with `display: flex; justifyContent: space-between; alignItems: center`:
```tsx
<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
  <Box>
    <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
      Quick Setup
    </Typography>
    <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
      Configure your resume in seconds
    </Typography>
  </Box>
  <Button
    color="inherit"
    variant="text"
    size="small"
    onClick={handleStartFresh}
  >
    Start Fresh
  </Button>
</Box>
```

### Pattern 2: TailoringPanel Visibility (INT-03 -- already implemented)
**What:** TailoringPanel button shows only when jobId exists in draft metadata
**Current implementation (BuildResumeWorkflow.tsx line 642):**
```tsx
{draft.metadata.jobId && (
  <Box sx={{ mt: 1 }}>
    <Button
      variant="outlined"
      color="primary"
      startIcon={<BoltIcon />}
      onClick={() => setTailoringPanelOpen(true)}
    >
      Tailoring Insights
    </Button>
  </Box>
)}
```
**Verification:** `draft.metadata.jobId` truthy check covers both `null` and `undefined` per JavaScript semantics. When QuickSetup confirms with a job, it sets `metadata.jobId = selectedJobId` (QuickSetupShell.tsx line 179). The `selectedJob` lookup at line 389 uses `jobs.find(job => job.id === draft.metadata.jobId)` -- if the job was deleted from the database, `selectedJob` will be `undefined` and the TailoringPanel at line 842 (`selectedJob &&`) will not render. This is the intended graceful degradation (D-07). **No code changes required.**

**TailoringPanel rendering (line 842):**
```tsx
{selectedJob && (
  <TailoringPanel
    open={tailoringPanelOpen}
    onClose={() => setTailoringPanelOpen(false)}
    job={selectedJob}
    draft={draft}
    actions={actions}
    profile={{ bullets, skills, projects, workHistory }}
    onOpenCreateBullet={bulletDialog.handleOpenCreateBulletDialog}
    onOpenCreateSkill={skillDialog.handleOpenCreateSkillDialog}
  />
)}
```

### Pattern 3: Redux Snapshot Preservation on setDraft
**What:** `setDraft` in builderSlice preserves undo snapshot state when setting new draft
**Source:** builderSlice.ts line 182-184
```typescript
setDraft: (state, action: PayloadAction<ResumeBuilderDraft>) => {
  // Preserve snapshot state when setting new draft (REV-02)
  return { ...action.payload, quickSetupSnapshot: state.quickSetupSnapshot, undoExpiresAt: state.undoExpiresAt };
},
```
This means the undo window (30s) persists even after Quick Setup confirmation dispatches a new draft to ReviewExportStep.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Confirmation dialog for Start Fresh | Custom modal with Ok/Cancel | No dialog -- D-02 explicitly says lightweight clear action, not destructive | User testing confirmed no dialog needed for reset |
| Clearing Redux snapshot | Custom implementation | `clearQuickSetupSnapshot()` already exists in builderSlice (line 244-247) | Built in Phase 141 |

## Runtime State Inventory

> Skip this section -- not a rename/refactor/migration phase. No string replacement or runtime state migration needed.

Step 2.5: SKIPPED (not a rename/refactor/migration phase)

## Common Pitfalls

### Pitfall 1: Forgetting to clear the undo snapshot
**What goes wrong:** User clicks "Start Fresh" during active undo window, then can still click "Undo Quick Setup" and restore old state even though they explicitly cleared selections
**Why it happens:** `handleStartFresh` resets local state but misses `dispatch(clearQuickSetupSnapshot())`
**How to avoid:** D-13 explicitly calls out that Start Fresh must clear the snapshot. Include `dispatch(clearQuickSetupSnapshot())` in the handler.
**Warning signs:** Undo button still appears after clicking Start Fresh

### Pitfall 2: Start Fresh button competing visually with "Start Building" CTA
**What goes wrong:** Start Fresh button uses primary/accent color, making "Start Building" less prominent
**Why it happens:** Using `variant="contained"` or `color="primary"` on Start Fresh
**How to avoid:** Use `color="inherit"` and `variant="text"` per UI-SPEC D-04 and D-05
**Warning signs:** Start Fresh button is visually louder than "Start Building" button

### Pitfall 3: Resetting draft state without clearing section card local expand state
**What goes wrong:** Section cards may have local `expanded` state that persists after Start Fresh
**Why it happens:** If section cards track expand/collapse state locally (not in Redux), those stay unchanged
**How to avoid:** Per QuickSetupShell.tsx, section card expand/collapse is NOT explicitly reset. Since Start Fresh resets all Redux selections (skillIds, projectIds, bulletIds), and the section cards are re-rendered when selections change, the visual state will be consistent. The expand state of section cards (SkillsCard, ProjectsCard, WorkHistoryCard) is controlled by the cards' own local state. Since Start Fresh doesn't change the expanded/collapsed state of cards, users may see expanded cards with empty selections. **This is acceptable behavior** -- the cards render empty but expanded, which is not broken, just potentially confusing. No action needed per D-01/D-02.

## Code Examples

### Existing Start Fresh-adjacent pattern: ConfirmationDialog handleGoBack
**Source:** QuickSetupShell.tsx lines 135-195 (handleConfirm + QuickSetupConfirmationDialog)
The confirmation dialog already demonstrates the pattern of resetting state and dispatching to Redux.

### Existing Redux clear pattern: restoreQuickSetupFromSnapshot
**Source:** builderSlice.ts lines 248-264
```typescript
restoreQuickSetupFromSnapshot: (state) => {
  if (state.quickSetupSnapshot) {
    state.selections = {
      bulletIds: [],
      workHistoryBulletIds: state.quickSetupSnapshot.workHistoryBulletIds,
      skillIds: state.quickSetupSnapshot.skillIds,
      projectIds: state.quickSetupSnapshot.projectIds,
    };
    if (state.coverLetter) {
      state.coverLetter.enabled = state.quickSetupSnapshot.coverLetterEnabled;
    }
    state.quickSetupSnapshot = null;
    state.undoExpiresAt = null;
  }
},
```

## State of the Art

No state changes. This phase does not modify any architectural decisions.

## Open Questions

1. **Does section card local expanded state need to be collapsed on Start Fresh?**
   - What we know: Section cards (SkillsCard, ProjectsCard, WorkHistoryCard) have local `expanded` state. Start Fresh resets Redux selections but not local UI state.
   - What's unclear: Whether an expanded card showing zero selections is confusing UX
   - Recommendation: Accept the current behavior. Expanding/collapsing is user-driven, not state-driven. After Start Fresh, the user sees empty selections in whatever expand state they left the cards in. This is not broken, just possibly unexpected. If it becomes a problem, a future phase can add expand state to Redux.

## Environment Availability

Step 2.6: SKIPPED (no external dependencies -- code/config-only changes)

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest |
| Config file | `client/vitest.config.ts` |
| Quick run command | `cd client && vitest run src/features/resumes/components/build-resume/__tests__/QuickSetupShell.test.tsx --reporter=dot` |
| Full suite command | `cd client && vitest run --reporter=dot` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| QS-07 | Start Fresh resets selectedJobId to null | unit | `vitest run QuickSetupShell.test.tsx -t "QS-07" --reporter=dot` | YES |
| QS-07 | Start Fresh resets resumeName to empty string | unit | `vitest run QuickSetupShell.test.tsx -t "QS-07" --reporter=dot` | YES |
| QS-07 | Start Fresh resets all section selections to empty arrays | unit | `vitest run QuickSetupShell.test.tsx -t "QS-07" --reporter=dot` | YES |
| QS-07 | Start Fresh clears quickSetupSnapshot in Redux | unit | `vitest run QuickSetupShell.test.tsx -t "QS-07" --reporter=dot` | YES |
| QS-07 | No confirmation dialog appears on Start Fresh click | unit | `vitest run QuickSetupShell.test.tsx -t "QS-07" --reporter=dot` | YES |
| QS-07 | Start Fresh button is visible and uses text/secondary style | unit | `vitest run QuickSetupShell.test.tsx -t "QS-07" --reporter=dot` | YES |
| INT-03 | TailoringPanel button visible when jobId is set | unit | `vitest run BuildResumeWorkflow.test.tsx -t "INT-03" --reporter=dot` | YES (partial) |
| INT-03 | TailoringPanel does not render when jobId is null | unit | `vitest run BuildResumeWorkflow.test.tsx -t "INT-03" --reporter=dot` | YES (partial) |

### Sampling Rate
- **Per task commit:** `vitest run QuickSetupShell.test.tsx --reporter=dot`
- **Per wave merge:** `vitest run --reporter=dot`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- **Test file:** `QuickSetupShell.test.tsx` already exists at `client/src/features/resumes/components/build-resume/__tests__/QuickSetupShell.test.tsx`
- **New tests needed for QS-07:** Add `describe('QS-07: Start Fresh')` block with tests for all Start Fresh behaviors
- **Framework install:** Vitest already configured, no install needed
- **INT-03 verification:** Existing tests in `BuildResumeWorkflow.test.tsx` and `BuildResumeWorkflow.job-context.test.tsx` already mock TailoringPanel and verify button rendering. Additional tests may not be needed if existing tests cover the jobId condition.

## Sources

### Primary (HIGH confidence)
- `client/src/features/resumes/components/build-resume/QuickSetupShell.tsx` -- source of truth for Start Fresh implementation location, existing state variables to reset
- `client/src/features/resumes/redux/builderSlice.ts` -- `clearQuickSetupSnapshot` action exists at line 244-247, `setDraft` snapshot preservation at line 182-184
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` -- TailoringPanel button condition (line 642) and panel condition (line 842), `selectedJob` useMemo (line 389)
- `client/src/features/resumes/components/build-resume/__tests__/QuickSetupShell.test.tsx` -- existing test patterns, mock infrastructure
- `.planning/phases/142-integration-polish/142-UI-SPEC.md` -- approved design contract for Start Fresh button styling and placement
- `.planning/phases/142-integration-polish/142-CONTEXT.md` -- D-01 through D-13 locked decisions

### Secondary (MEDIUM confidence)
- `.planning/phases/141-review-confirmation/141-CONTEXT.md` -- builderSlice snapshot pattern, undo window implementation details

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- no changes, existing stack confirmed
- Architecture: HIGH -- pattern is trivial (one handler, one button)
- Pitfalls: HIGH -- pitfalls are well-understood and documented in D-01 through D-13

**Research date:** 2026-03-27
**Valid until:** 2026-04-26 (30 days -- this phase is stable, no fast-moving technology)

## Research Complete

**Phase:** 142 - Integration & Polish
**Confidence:** HIGH

### Key Findings
- **QS-07:** One button + one handler in QuickSetupShell.tsx. State to reset: selectedJobId, resumeName, skillIds, projectIds, workHistoryBulletIds (via actions), and quickSetupSnapshot (via dispatch). No dialog, top-right text button.
- **INT-03:** Already implemented in BuildResumeWorkflow.tsx. Button at line 642 checks `draft.metadata.jobId`, panel at line 842 checks `selectedJob`. No code changes needed.
- **D-13:** Start Fresh must call `dispatch(clearQuickSetupSnapshot())` to prevent undo after clearing.
- **No new packages, no new patterns, no new dependencies.**

### File Created
`/Users/michaelrobert/Documents/GitHub/resume-hub/.planning/phases/142-integration-polish/142-RESEARCH.md`

### Confidence Assessment
| Area | Level | Reason |
|------|-------|--------|
| Standard Stack | HIGH | No changes to stack -- all existing |
| Architecture | HIGH | Simple one-button addition + handler function |
| Pitfalls | HIGH | All pitfalls documented in locked decisions (D-01 through D-13) |

### Open Questions
1. Should section card expanded state be collapsed on Start Fresh? Recommendation: Accept current behavior (expand state unchanged, but selections cleared). See Common Pitfalls section.

### Ready for Planning
Research complete. Planner can now create PLAN.md files.
