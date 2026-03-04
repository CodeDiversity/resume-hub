# Phase 32: In-Flow Bullet Creation in Build Resume - Research

**Researched:** 2026-03-03  
**Domain:** React 19 + MUI 7 modal workflow integration with RTK Query cache synchronization  
**Confidence:** HIGH

## User Constraints (from CONTEXT.md)

### Locked Decisions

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

### Deferred Ideas (OUT OF SCOPE)
- Full save/export success-error reliability across Build Resume remains Phase 33 scope.
- Any new navigation shortcuts, global quick-add patterns, or cross-page creation surfaces are outside Phase 32.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| BUL-01 | User can add a new bullet from the Build Resume Select Content step without leaving the workflow. | Use workflow-owned modal state in `BuildResumeWorkflow` and render trigger in `SelectContentStep`; no route transition. |
| BUL-02 | User can complete bullet creation inline (dialog or inline form) and return to selection context seamlessly. | Use MUI `Dialog` + controlled `onClose(reason)` handling + unsaved-confirm gate + focus restoration defaults. |
| BUL-03 | Newly created bullet appears immediately in selectable lists without manual page refresh. | Use RTK Query invalidation (`invalidatesTags`) and targeted local selection patching (or `updateQueryData`) for immediate UI reflect. |
| BUL-04 | User can optionally associate the new bullet with a selected work history entry during the same flow. | Keep multi-select work-history picker in dialog; run association requests with `Promise.allSettled` and explicit partial-success messaging. |

## Summary

The established architecture for this phase is: keep Build Resume as the single owner of in-flow creation state, open a modal dialog from Select Content, submit create mutation first, then execute optional bullet-to-work-history links, and finally synchronize local selection state plus RTK Query caches so the new bullet is immediately selectable.

Use the project's existing stack (React 19, MUI 7, RTK Query). Do not add a second data-fetching layer or custom modal infrastructure. RTK Query already supports invalidation and optional manual cache updates for optimistic/pessimistic UX, and MUI `Dialog` already provides modal/focus semantics aligned with WAI-ARIA.

SOTA vs stale assumptions: current RTK Query guidance still favors tag-based automated refetching first, manual cache updates only when needed for immediate UX. Current MUI guidance favors `slots`/`slotProps` APIs over deprecated `*Props` patterns (including `Dialog` `PaperProps` deprecation). Older “build your own modal/focus trap” advice is outdated for this stack.

**Primary recommendation:** Implement in-flow bullet create as a workflow-orchestrated MUI Dialog using existing `BulletForm`, RTK Query invalidation, and explicit partial-success handling via `Promise.allSettled`.

## Standard Stack

### Core
| Library | Version (repo) | Purpose | Why Standard |
|---------|----------------|---------|--------------|
| `react` / `react-dom` | `19.2.0` | UI/state and event-driven submission | Official React guidance: shared state should live in closest common parent for coordinated UI behavior. |
| `@mui/material` | `7.3.8` | Modal dialog, form controls, focus/aria behavior | Dialog/Modal implement standard modal semantics and accessibility defaults. |
| `@reduxjs/toolkit` RTK Query | `2.11.2` | Mutation + cache invalidation + optional manual cache patch | Officially recommended for automated re-fetching via tags; manual updates supported when immediate UX is required. |

### Supporting
| Library | Version (repo) | Purpose | When to Use |
|---------|----------------|---------|-------------|
| Existing `BulletForm` component | local | Reuse validated bullet create/edit UI with optional multi-association picker | Default form surface for the dialog to avoid duplicate form behavior. |
| Existing UI snackbar slice (`showSnackbar`) | local | Global success/error feedback | Use for consolidated success, failure, and partial-success outcomes. |
| `Promise.allSettled` (native) | ES2020+ | Link/unlink fan-out with mixed outcomes | Use for BUL-04 partial-success requirement (don't fail all on one failed link). |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Reusing `BulletForm` in modal | New inline custom form | Slower delivery, duplicate validation logic, higher UX drift risk. |
| RTK Query invalidation + targeted patching | Full manual local data store sync | Higher bug risk and stale-state drift across lists. |
| MUI `Dialog` | Custom portal/focus-trap modal | Recreates solved a11y/focus problems and increases regression risk. |

**Installation:**
```bash
# No new dependencies required for Phase 32.
```

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/resumes/components/build-resume/
├── BuildResumeWorkflow.tsx                 # Own modal-open state + create/link orchestration
├── steps/SelectContentStep.tsx             # Render in-flow trigger and pass callbacks
└── StepFooterActions.tsx                   # Disable step nav while dialog is active

client/src/features/bullets/components/
└── BulletForm.tsx                          # Reused form UI inside Build Resume dialog

client/src/features/resumes/components/
└── WorkHistorySelector.tsx                 # Show and highlight new bullet in selected job accordion
```

### Pattern 1: Parent-Orchestrated Modal Flow
**What:** Keep modal open/dirty/submitting state in `BuildResumeWorkflow` (closest shared parent), pass controlled props/callbacks into `SelectContentStep` and dialog form.
**When to use:** Any in-flow creation that must coordinate step navigation, selected bullets, and target job state.
**Why:** React shared-state pattern prevents split-brain UI state across child components.

### Pattern 2: Two-Phase Mutation Pipeline
**What:** `createBullet` first, then optional association requests, then unified feedback payload.
**When to use:** Entity creation with optional secondary links where partial success is valid.
**Why:** Preserves created bullet even when some links fail, matching locked requirements.

### Pattern 3: Cache-Backed Immediate Visibility
**What:** Rely on RTK Query tags for canonical refresh; optionally patch local selected IDs immediately to auto-select and reveal the new bullet.
**When to use:** New bullet must appear and be selected immediately without manual refresh.
**Why:** Balances correctness (refetch truth) and speed (instant UX).

### Pattern 4: Controlled Dialog Close Reasons
**What:** Gate `Dialog` close behavior via `onClose(event, reason)` and dirty-state confirmation.
**When to use:** Need to prevent accidental discard on backdrop click/Escape while unsaved edits exist.
**Why:** MUI provides close reason channel; use it instead of ad-hoc event hacks.

### Anti-Patterns to Avoid
- **Modal state split between `SelectContentStep` and `BuildResumeWorkflow`:** Causes desynchronization with step gating and selection state.
- **Link requests in `Promise.all` without partial accounting:** First failure aborts aggregate and hides successful links.
- **Manual DOM focus trap logic:** Reimplements behavior already provided by MUI `Modal`/`Dialog`.
- **Assuming RTK Query is normalized across endpoints:** It is not; duplicates across endpoint caches are expected.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Modal accessibility/focus trap/restore | Custom portal + keyboard focus trap manager | MUI `Dialog`/`Modal` defaults | Official APIs already handle modal focus lifecycle and accessibility behaviors. |
| Cross-component workflow state coordination | Ad-hoc event bus between step components | React lifted state in `BuildResumeWorkflow` | Single source of truth avoids selection/navigation drift. |
| Cache synchronization after mutation | Bespoke local cache maps across components | RTK Query `invalidatesTags`, `providesTags`, and optional `updateQueryData` | Canonical pattern in RTK Query docs; fewer stale-state bugs. |
| Partial success fan-out bookkeeping | Custom promise orchestration that fails fast | `Promise.allSettled` + explicit result mapping | Built-in settled outcomes match “keep bullet, report failed links” requirement. |
| Deprecated MUI prop migration logic | New usage of `PaperProps`/legacy slot props | `slotProps`/`slots` patterns | Current MUI migration guidance marks older props as deprecated. |

**Key insight:** Most complexity here is orchestration and synchronization, not raw UI rendering. Reuse existing stack primitives and avoid new infrastructure.

## Common Pitfalls

### Pitfall 1: Dialog closes unexpectedly and drops edits
**What goes wrong:** Backdrop click/Escape closes create form despite dirty input.  
**Why it happens:** Default close flow not gated by `reason` and dirty-state confirmation.  
**How to avoid:** Intercept `onClose(_, reason)`; require explicit discard confirmation when dirty.  
**Warning signs:** User reports "I lost my bullet draft" after accidental click outside dialog.

### Pitfall 2: New bullet not immediately visible in selector
**What goes wrong:** Create succeeds, but selector UI shows stale list until another action.  
**Why it happens:** Mutation success does not propagate to all dependent caches/selections quickly enough.  
**How to avoid:** Keep `invalidatesTags: ['Bullet']`, and update local selected work-history bullet IDs immediately after successful create/link resolution.  
**Warning signs:** Snackbar success appears but new bullet row is absent until manual refresh or navigation.

### Pitfall 3: Partial link failures are silently swallowed
**What goes wrong:** Bullet created; some associations fail; user gets success with no caveat.  
**Why it happens:** Swallowed catch blocks and no settled-result reporting.  
**How to avoid:** Use `Promise.allSettled`, aggregate failed work-history IDs, emit explicit partial-success feedback + retry guidance.  
**Warning signs:** Inconsistent linked counts across jobs with only "success" message shown.

### Pitfall 4: Duplicate writes triggered from effects
**What goes wrong:** Network writes run from effects and can execute unexpectedly in dev/Strict Mode or on remount.  
**Why it happens:** Submission logic tied to render lifecycle rather than user event handler.  
**How to avoid:** Keep create/link writes inside explicit submit handlers.  
**Warning signs:** Duplicate create attempts in local development or after navigation back/forward.

### Pitfall 5: RTK Query cache expectations mismatch
**What goes wrong:** Team expects single normalized copy of bullet across all endpoints and gets mismatched views.  
**Why it happens:** RTK Query does not implement cross-endpoint normalized cache by default.  
**How to avoid:** Treat each endpoint cache entry independently; rely on tag invalidation to refresh relevant entries.  
**Warning signs:** One list updates while another stale list remains unchanged until refetch.

## Code Examples

Verified implementation patterns to apply directly in Phase 32.

### 1) Controlled dialog close with dirty-confirm
```typescript
// Pattern: gate close by MUI reason + dirty form state.
const handleDialogClose = (
  _event: object,
  reason?: 'backdropClick' | 'escapeKeyDown'
) => {
  if (isSubmitting) return;

  const attemptedImplicitClose =
    reason === 'backdropClick' || reason === 'escapeKeyDown';

  if (isDirty && attemptedImplicitClose) {
    setDiscardConfirmOpen(true);
    return;
  }

  setCreateDialogOpen(false);
};
```
Source basis: MUI Dialog `onClose(event, reason)` API and modal behavior docs.

### 2) Create then link with partial-success accounting
```typescript
const onSubmitCreateBullet = async (data: CreateBulletDto, workHistoryIds: string[]) => {
  const created = await createBullet(data).unwrap();

  const settled = await Promise.allSettled(
    workHistoryIds.map((workHistoryId) => linkBullet(workHistoryId, created.id))
  );

  const failedLinks = settled
    .map((result, index) => ({ result, workHistoryId: workHistoryIds[index] }))
    .filter((x) => x.result.status === 'rejected');

  if (failedLinks.length === 0) {
    dispatch(showSnackbar({ message: 'Bullet created and linked.', severity: 'success' }));
  } else {
    dispatch(showSnackbar({
      message: `Bullet created. ${failedLinks.length} link(s) failed; retry available.`,
      severity: 'warning',
    }));
  }
};
```
Source basis: MDN `Promise.allSettled` semantics + phase requirement for partial success behavior.

### 3) Immediate selection + canonical cache refresh
```typescript
const [createBullet] = useCreateBulletMutation();

const onCreateComplete = async (payload: CreateBulletDto) => {
  const created = await createBullet(payload).unwrap();

  // Immediate UX update (auto-select new bullet)
  actions.setWorkHistoryBulletIds([
    created.id,
    ...draft.selections.workHistoryBulletIds,
  ]);

  // Canonical list freshness comes from RTK Query invalidatesTags in bulletsApi
  // createBullet: invalidatesTags: ['Bullet']
};
```
Source basis: RTK Query automated re-fetching + existing repo `bulletsApi` invalidation pattern.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Custom modal wrappers with manual focus-lock patches | Use framework dialog primitives (`MUI Dialog/Modal`) with built-in a11y semantics | Matured across recent MUI major versions; current v7 docs continue this | Lower accessibility regression risk and less bespoke code. |
| Heavy manual cache management after each mutation | Tag-based invalidation first; manual `updateQueryData` only when immediate UX patch is needed | RTK Query guidance (ongoing, current docs) | Faster implementation with fewer stale-data bugs. |
| Broad usage of deprecated `*Props` APIs in MUI overlays | `slots` and `slotProps` APIs | MUI v7 migration guidance | Future-proofs dialog customizations and avoids migration churn. |

**Deprecated/outdated for this phase:**
- Relying on `Dialog` `PaperProps` as forward-looking customization API (deprecated; use `slotProps.paper`).
- Assuming RTK Query maintains a normalized shared cache across endpoints.

## Open Questions

1. **Primary associated job rule when multiple jobs are linked**
   - What we know: must focus one primary associated job and show additional link count.
   - What's unclear: deterministic ordering rule (first selected, currently expanded, or most recent chronology).
   - Recommendation: choose deterministic rule now (first selected) and codify in tests.

2. **Highlight lifecycle for newly created bullet row**
   - What we know: row must be highlighted after save.
   - What's unclear: timeout duration and reduced-motion behavior.
   - Recommendation: use semantic selected style + timed accent (3-5s) and disable animation for reduced-motion users.

3. **Association retry UX scope in Phase 32**
   - What we know: partial-success must include retry guidance.
   - What's unclear: inline retry action now vs deferred to later phase.
   - Recommendation: implement minimal retry CTA in snackbar/dialog banner in Phase 32; avoid broader reliability framework (Phase 33).

## Sources

### Primary (HIGH confidence)
- React docs: Sharing state between components (single source of truth / lifted state)  
  https://react.dev/learn/sharing-state-between-components
- React docs: useEffect caveats (Strict Mode extra cycle; avoid effect-driven writes)  
  https://react.dev/reference/react/useEffect
- React docs: Synchronizing with Effects (writes belong in event handlers for user actions)  
  https://react.dev/learn/synchronizing-with-effects
- Redux Toolkit RTK Query: automated re-fetching via tags  
  https://redux-toolkit.js.org/rtk-query/usage/automated-refetching
- Redux Toolkit RTK Query: manual cache updates (`updateQueryData`/`upsertQueryData`) and optimistic/pessimistic patterns  
  https://redux-toolkit.js.org/rtk-query/usage/manual-cache-updates
- Redux Toolkit RTK Query: cache behavior and explicit non-normalized-cache tradeoff  
  https://redux-toolkit.js.org/rtk-query/usage/cache-behavior
- Redux Toolkit RTK Query `createApi` guidance (single API slice, invalidation behavior)  
  https://redux-toolkit.js.org/rtk-query/api/createApi
- MUI Dialog API (`onClose` reason, deprecations including `PaperProps`)  
  https://mui.com/material-ui/api/dialog/
- MUI Modal API/accessibility behavior (focus management defaults and warnings)  
  https://mui.com/material-ui/api/modal/
  https://mui.com/material-ui/react-modal/
- WAI-ARIA APG modal dialog pattern (inert background, focus trapping, Escape behavior)  
  https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- MDN Promise concurrency: `Promise.allSettled` for mixed outcomes  
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled

### Secondary (MEDIUM confidence)
- MUI deprecated API migration guide (`slotProps`/`slots` migration specifics)  
  https://mui.com/material-ui/migration/migrating-from-deprecated-apis/

### Tertiary (LOW confidence)
- None.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - matches installed dependencies and official guidance for current versions.
- Architecture: HIGH - aligned with current code boundaries and React/RTK/MUI canonical patterns.
- Pitfalls: HIGH - supported by official docs and directly observable repo behavior.

**Quality gate check:**
- [x] All domains investigated (stack, patterns, pitfalls, SOTA drift)
- [x] Negative claims verified with official docs
- [x] Multiple sources for critical claims
- [x] Confidence levels assigned honestly
- [x] Section names match plan-phase expected sections

**Research date:** 2026-03-03  
**Valid until:** 2026-04-02
