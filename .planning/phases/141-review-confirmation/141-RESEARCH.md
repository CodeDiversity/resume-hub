# Phase 141: Review & Confirmation - Research

**Researched:** 2026-03-27
**Domain:** React/MUI frontend - confirmation modal, undo window, streamlined navigation
**Confidence:** HIGH

## Summary

Phase 141 implements the Review & Confirmation step for the v4.6 streamlined builder flow. After a user confirms their Quick Setup selections, they see a confirmation modal with a summary of their choices, have 30 seconds to undo, and land on the Review & Export step. The entire flow reduces the builder from 8 steps to 3 maximum.

**Primary recommendation:** Build a lightweight `QuickSetupConfirmationDialog` component that intercepts the "Start Building" click, displays a summary using existing MUI components, and triggers a Redux-based undo snapshot with a visible countdown timer.

## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Clicking "Start Building" in QuickSetupShell opens a confirmation modal — does NOT immediately navigate
- **D-02:** Modal displays summary: selected skill count, bullet count, project count, cover letter status (REV-01)
- **D-03:** Modal has two actions: "Confirm" (primary) and "Go Back" (secondary)
- **D-04:** "Confirm" dispatches `setDraft(preconfiguredDraft)` + `setStep('review-export')` and closes modal
- **D-05:** "Go Back" closes modal, returns user to Quick Setup with selections intact
- **D-06:** 30-second undo window begins on "Confirm" click (REV-02)
- **D-07:** On "Confirm", snapshot current QuickSetup selections before dispatching configured draft
- **D-08:** Undo state stored in Redux: `quickSetupSnapshot` + `undoExpiresAt` (timestamp)
- **D-09:** "Undo Quick Setup" button appears in top-right corner of ReviewExportStep (unobtrusive but visible)
- **D-10:** Undo button only visible during 30-second window — auto-hides after expiry
- **D-11:** Clicking "Undo" restores snapshot, dispatches `setStep('quick-setup')`, clears snapshot
- **D-12:** After 30s, snapshot auto-clears from Redux (no user action needed)
- **D-13:** 30-second timer is explicit — no silent expiration UX, countdown visible
- **D-14:** WorkflowProgressRail hidden entirely when in streamlined mode (no resumeId — new resume flow)
- **D-15:** No separate Experience, Projects, or Skills steps in streamlined flow
- **D-16:** Organize step (Phase 139) sits between Quick Setup and Cover Letter: Quick Setup -> Organize -> [Cover Letter if enabled] -> Review & Export
- **D-17:** Cover Letter step placement: after Organize, before Review & Export (per Phase 139 D-08)
- **D-18:** `QuickSetupShell.tsx` `handleStartBuilding` modified to open confirmation modal instead of direct dispatch
- **D-19:** `BuildResumeWorkflow.tsx` receives streamlined step flow — `WorkflowProgressRail` conditionally hidden
- **D-20:** `ReviewExportStep` extended to show "Undo Quick Setup" button when undo snapshot exists in Redux

### Deferred Ideas
None — discussion stayed within phase scope

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| REV-01 | After confirming Quick Setup, summary shows: skill count, bullet count, project count, cover letter status | D-02 locks modal content; counts available from draft.selections |
| REV-02 | 30-second undo via "Undo" button that appears | D-06 through D-13 specify Redux-based snapshot + countdown |
| REV-03 | After Quick Setup confirmation, user lands on Review & Export step | D-04 confirms setStep('review-export') on Confirm |
| NAV-01 | Maximum 3 steps: Quick Setup -> (optional Cover Letter) -> Review & Export | D-16, D-17 specify step order |
| NAV-02 | No separate Experience/Projects/Skills steps | D-15 confirms content selection only in Quick Setup |

## Standard Stack

No new packages required. Existing stack covers all requirements.

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @mui/material Dialog | ^5.x | Confirmation modal | Existing modal pattern (AiRewriteDialog, BulletForm) |
| @mui/material Alert | ^5.x | Summary display | Already used in ReviewExportStep "Evidence Summary" |
| @mui/material Button | ^5.x | Primary/secondary actions | Standard MUI |
| @mui/material Typography | ^5.x | Countdown text | Already used throughout |
| Redux Toolkit | ^2.x | Undo snapshot state | Existing builderSlice infrastructure |
| react-hook-form | ^7.x | Not needed | Modal is simple enough for local state |

**No new npm packages required** — per STATE.md v4.6 decision.

## Architecture Patterns

### Recommended Project Structure

```
client/src/features/resumes/components/build-resume/
├── QuickSetupConfirmationDialog.tsx  (NEW - confirmation modal)
├── QuickSetupShell.tsx               (MODIFIED - intercept handleStartBuilding)
├── BuildResumeWorkflow.tsx           (MODIFIED - streamlined flow + conditional rail)
├── steps/
│   └── ReviewExportStep.tsx          (MODIFIED - add undo button)
└── redux/
    └── builderSlice.ts               (MODIFIED - add undo snapshot state)
```

### Pattern 1: Confirmation Modal (Lightweight Dialog)

**What:** Simple Dialog with summary counts and two action buttons
**When to use:** When user needs to confirm before a significant action
**Implementation:**

```typescript
// QuickSetupConfirmationDialog.tsx (pattern from AiRewriteDialog.tsx and BulletForm.tsx)
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Stack,
  Alert,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

// D-02: Shows skill count, bullet count, project count, cover letter status
// D-03: Two actions - "Confirm" (primary) and "Go Back" (secondary)
```

**Source:** `AiRewriteDialog.tsx` (lines 202-207 for Dialog pattern), `BulletForm.tsx` (confirm dialog pattern)

### Pattern 2: Redux Undo Snapshot

**What:** Store quickSetupSnapshot and undoExpiresAt in Redux builderSlice
**When to use:** When user needs reversible action within a time window
**Why:** Existing builderSlice infrastructure makes this natural

```typescript
// builderSlice.ts additions
interface BuilderState {
  // ... existing fields
  quickSetupSnapshot: QuickSetupSelections | null;
  undoExpiresAt: number | null;  // Unix timestamp
}

interface QuickSetupSelections {
  skillIds: string[];
  projectIds: string[];
  workHistoryBulletIds: string[];
  coverLetterEnabled: boolean;
  resumeName: string;
  selectedJobId: string | null;
}
```

**D-07:** Snapshot taken BEFORE dispatching configured draft
**D-12:** Auto-clear after 30s using useEffect with setTimeout

### Pattern 3: Countdown Timer

**What:** Visible countdown showing remaining undo time
**When to use:** D-13 requires explicit timer, not silent expiration
**Implementation:** useState + useEffect with setInterval updating every second

```typescript
// In ReviewExportStep - top-right corner undo button with countdown
const [remainingSeconds, setRemainingSeconds] = useState<number>(0);

useEffect(() => {
  if (!undoExpiresAt) {
    setRemainingSeconds(0);
    return;
  }
  const tick = () => {
    const remaining = Math.max(0, Math.ceil((undoExpiresAt - Date.now()) / 1000));
    setRemainingSeconds(remaining);
  };
  tick();
  const interval = setInterval(tick, 1000);
  return () => clearInterval(interval);
}, [undoExpiresAt]);
```

### Pattern 4: Conditional WorkflowProgressRail

**What:** Hide progress rail when in streamlined mode
**When to use:** D-14 - when building new resume (no resumeId)
**Implementation:**

```typescript
// BuildResumeWorkflow.tsx
const isStreamlinedMode = !resume;  // new resume flow

// In render:
{!isStreamlinedMode && (
  <WorkflowProgressRail ... />
)}
```

### Pattern 5: Streamlined Step Flow

**What:** Maximum 3 steps in new flow vs 8 in original
**Step order (D-16, D-17):** Quick Setup -> Organize -> [Cover Letter if enabled] -> Review & Export
**Implementation:** `STREAMLINED_STAGES` constant + navigation logic

```typescript
const STREAMLINED_STAGES: Array<{ id: ResumeBuilderStageId; label: string }> = [
  { id: 'quick-setup', label: 'Quick Setup' },
  { id: 'organize', label: 'Organize' },
  { id: 'cover-letter', label: 'Cover Letter' },  // optional
  { id: 'review-export', label: 'Review & Export' },
];
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Modal dialog | Custom modal with portal | MUI Dialog | Already used for AiRewriteDialog, BulletForm — consistent UX |
| Timer/countdown | setTimeout chains | useEffect + setInterval | Cleaner, no closure leaks |
| Undo state management | localStorage or context | Redux builderSlice | Existing infrastructure, already manages draft state |
| Visibility toggle | CSS display:none | Conditional render | Cleaner, no layout shift |

**Key insight:** The undo window is intentionally limited (30s, not full undo/redo). Redux state is appropriate because the snapshot is transient and tied to the current workflow session.

## Common Pitfalls

### Pitfall 1: Race Condition on Undo
**What goes wrong:** User clicks Undo after 30s expiry, but stale UI shows button
**Why it happens:** Timer not synchronized with Redux state
**How to avoid:** Single source of truth from `undoExpiresAt` in Redux; component computes remaining time from this value
**Warning signs:** Countdown jumps or shows negative numbers

### Pitfall 2: Double-Dispatch on Confirm
**What goes wrong:** Modal closes but navigation happens before async profile fetch completes
**Why it happens:** handleStartBuilding awaits profile, then dispatches setDraft + setStep
**How to avoid:** Modal close and dispatch happen in sequence within the same async handler (already the case in existing code)
**Warning signs:** "Start Building" button stays disabled after click

### Pitfall 3: Snapshot Captures Stale Selections
**What goes wrong:** Undo restores selections that don't match what user sees in Quick Setup
**Why it happens:** Snapshot taken at confirm time, but section cards may have their own local state
**How to avoid:** Snapshot the Redux draft.selections, not local component state (D-07)
**Warning signs:** Undo "Go Back" feels like it jumped to wrong state

### Pitfall 4: Timer Leak on Unmount
**What goes wrong:** Component unmounts but interval keeps running
**Why it happens:** useEffect cleanup not properly clearing interval
**How to avoid:** Always return cleanup function from useEffect with interval
**Warning signs:** Memory leak warnings in tests

## Code Examples

### QuickSetupShell.handleStartBuilding Modification

**Current (QuickSetupShell.tsx lines 111-168):**
```typescript
const handleStartBuilding = async () => {
  // ... saveSelections, getProfile, build draft ...
  actions.setDraft(preconfiguredDraft);  // immediate
  actions.setStep('review-export');      // immediate navigation
};
```

**Modified (D-18):**
```typescript
const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

const handleStartBuilding = async () => {
  // Save smart defaults (non-blocking)
  try {
    await saveSelections({ ... });
  } catch { /* non-blocking */ }

  // Open confirmation modal instead of immediate navigation
  setConfirmDialogOpen(true);
};

const handleConfirm = async () => {
  // Fetch profile, build draft
  const profile = await getProfile();
  const preconfiguredDraft = { ... };

  // D-07: Snapshot current selections BEFORE dispatch
  dispatch(setQuickSetupSnapshot({
    skillIds: draft.selections?.skillIds ?? [],
    projectIds: draft.selections?.projectIds ?? [],
    workHistoryBulletIds: draft.selections?.workHistoryBulletIds ?? [],
    coverLetterEnabled: draft.coverLetter?.enabled ?? false,
    resumeName,
    selectedJobId,
  }));
  dispatch(setUndoExpiresAt(Date.now() + 30000));

  setConfirmDialogOpen(false);
  actions.setDraft(preconfiguredDraft);
  actions.setStep('review-export');
};
```

### ReviewExportStep Undo Button (D-09, D-10, D-13)

```typescript
// In ReviewExportStep.tsx
const quickSetupSnapshot = useAppSelector(state => state.builder.quickSetupSnapshot);
const undoExpiresAt = useAppSelector(state => state.builder.undoExpiresAt);
const [remainingSeconds, setRemainingSeconds] = useState(0);

useEffect(() => {
  if (!undoExpiresAt) {
    setRemainingSeconds(0);
    return;
  }
  const tick = () => {
    const remaining = Math.max(0, Math.ceil((undoExpiresAt - Date.now()) / 1000));
    setRemainingSeconds(remaining);
  };
  tick();
  const interval = setInterval(tick, 1000);
  return () => clearInterval(interval);
}, [undoExpiresAt]);

// D-09: Button in top-right corner, visible only during 30s window
{quickSetupSnapshot && remainingSeconds > 0 && (
  <Box sx={{ position: 'absolute', top: 16, right: 16 }}>
    <Button
      variant="text"
      color="secondary"
      onClick={handleUndo}
    >
      Undo Quick Setup ({remainingSeconds}s)
    </Button>
  </Box>
)}
```

### builderSlice Additions

```typescript
// New state shape
interface BuilderState {
  // ... existing
  quickSetupSnapshot: QuickSetupSelections | null;
  undoExpiresAt: number | null;
}

// New actions
setQuickSetupSnapshot: (state, action: PayloadAction<QuickSetupSelections | null>) => {
  state.quickSetupSnapshot = action.payload;
},
setUndoExpiresAt: (state, action: PayloadAction<number | null>) => {
  state.undoExpiresAt = action.payload;
},
clearQuickSetupSnapshot: (state) => {
  state.quickSetupSnapshot = null;
  state.undoExpiresAt = null;
},
```

### Confirmation Dialog Component

```typescript
// QuickSetupConfirmationDialog.tsx
interface QuickSetupConfirmationDialogProps {
  open: boolean;
  skillCount: number;
  bulletCount: number;
  projectCount: number;
  coverLetterEnabled: boolean;
  onConfirm: () => void;
  onGoBack: () => void;
}

export default function QuickSetupConfirmationDialog({
  open,
  skillCount,
  bulletCount,
  projectCount,
  coverLetterEnabled,
  onConfirm,
  onGoBack,
}: QuickSetupConfirmationDialogProps) {
  return (
    <Dialog open={open} onClose={onGoBack} maxWidth="sm" fullWidth>
      <DialogTitle>Confirm Your Selections</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          You're about to build a resume with:
        </Typography>
        <Stack spacing={1} sx={{ mb: 2 }}>
          <Alert severity="info">{skillCount} skills selected</Alert>
          <Alert severity="info">{bulletCount} bullets selected</Alert>
          <Alert severity="info">{projectCount} projects selected</Alert>
          <Alert severity={coverLetterEnabled ? 'success' : 'warning'}>
            Cover Letter: {coverLetterEnabled ? 'Enabled' : 'Disabled'}
          </Alert>
        </Stack>
        <Typography variant="caption" color="text.secondary">
          You can adjust these later on the Review & Export step.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onGoBack} color="inherit">Go Back</Button>
        <Button onClick={onConfirm} variant="contained" color="primary">
          Confirm & Build
        </Button>
      </DialogActions>
    </Dialog>
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Immediate navigation on "Start Building" | Confirmation modal first | Phase 141 | User consent + summary awareness |
| No undo after setup | 30s undo window | Phase 141 | Recovery from accidental confirmations |
| 8-step builder flow | 3-step max streamlined | Phase 137-141 | Faster resume creation |
| Full WorkflowProgressRail always | Conditionally hidden | Phase 141 | Cleaner UI for new resume flow |

**No deprecated approaches** in this phase scope.

## Open Questions

1. **Streamlined mode detection**
   - What we know: D-14 says `!resume` (new resume flow)
   - What's unclear: Should there be a URL param to force full mode? (user explicitly declined advanced mode escape hatch per STATE.md)
   - Recommendation: Stick with `!resume` detection; no escape hatch needed per user decision

2. **Cover Letter step in streamlined flow**
   - What we know: D-16, D-17 specify order: Quick Setup -> Organize -> [Cover Letter] -> Review & Export
   - What's unclear: Does the Cover Letter step exist if coverLetterEnabled is false in selections?
   - Recommendation: Skip the step entirely if coverLetterEnabled is false (don't render CoverLetterStep in the flow)

3. **Timer persistence across page refresh**
   - What we know: 30s window stored in Redux with undoExpiresAt timestamp
   - What's unclear: Should refresh reset the timer or keep remaining time?
   - Recommendation: Reset timer on page refresh (Date.now() + 30000 is calculated at confirm time, so refresh recalculates from stored expiry timestamp — this is correct behavior)

## Environment Availability

> Step 2.6: SKIPPED (no external dependencies identified)

This phase is purely frontend code changes:
- No new npm packages (existing MUI + Redux)
- No external services required
- No CLI tools needed
- No runtime dependencies beyond existing React/MUI/Redux stack

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest ^1.x + React Testing Library |
| Config file | `client/vitest.config.ts` |
| Quick run command | `cd client && npm test -- --run src/features/resumes/components/build-resume/__tests__/QuickSetupShell.test.tsx` |
| Full suite command | `cd client && npm test -- --run src/features/resumes/components/build-resume/` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| REV-01 | Modal shows skill/bullet/project count + cover letter status | Unit | `QuickSetupConfirmationDialog.test.tsx` | Create new |
| REV-01 | Summary counts match draft.selections | Unit | `QuickSetupShell.test.tsx` | Extend existing |
| REV-02 | Undo button appears during 30s window | Unit | `ReviewExportStep.test.tsx` | Extend existing |
| REV-02 | Undo button hidden after expiry | Unit | `ReviewExportStep.test.tsx` | Extend existing |
| REV-02 | Clicking undo restores snapshot + navigates to quick-setup | Unit | `BuildResumeWorkflow.test.tsx` | Extend existing |
| REV-03 | Confirm navigates to review-export step | Unit | `QuickSetupShell.test.tsx` | Extend existing |
| NAV-01 | Streamlined mode has max 3 steps | Unit | `BuildResumeWorkflow.test.tsx` | Extend existing |
| NAV-02 | No Experience/Projects/Skills steps in streamlined mode | Unit | `BuildResumeWorkflow.test.tsx` | Extend existing |
| INT-02 | Draft pre-populated by Quick Setup selections | Unit | `QuickSetupShell.test.tsx` | Extend existing |

### Sampling Rate
- **Per task commit:** QuickSetupShell tests only (`--run .../QuickSetupShell.test.tsx`)
- **Per wave merge:** Full build-resume test suite
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/features/resumes/components/build-resume/__tests__/QuickSetupConfirmationDialog.test.tsx` — covers REV-01 (new file)
- [ ] `client/src/features/resumes/components/build-resume/__tests__/ReviewExportStep.undo.test.tsx` — covers REV-02 (new file)
- [ ] Existing `QuickSetupShell.test.tsx`, `BuildResumeWorkflow.test.tsx`, `ReviewExportStep.test.tsx` extended for new behaviors
- [ ] `client/src/features/resumes/redux/__tests__/builderSlice.test.ts` extended for new actions
- Framework install: None — vitest already configured

*(If no gaps: "None — existing test infrastructure covers all phase requirements")*

## Sources

### Primary (HIGH confidence)
- `client/src/features/resumes/components/build-resume/QuickSetupShell.tsx` — existing handleStartBuilding (lines 111-168) to be modified
- `client/src/features/resumes/components/build-resume/steps/ReviewExportStep.tsx` — Evidence Summary pattern to reuse
- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx` — modal pattern (Dialog, DialogTitle, DialogContent, DialogActions)
- `client/src/features/resumes/redux/builderSlice.ts` — existing state structure to extend
- `client/src/features/resumes/components/build-resume/__tests__/QuickSetupShell.test.tsx` — test patterns

### Secondary (MEDIUM confidence)
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` — STAGES array, conditional rendering patterns
- `.planning/phases/141-review-confirmation/141-CONTEXT.md` — all decisions D-01 through D-20
- `.planning/STATE.md` — v4.6 decisions (30-second undo window, no new packages)

### Tertiary (LOW confidence)
- None

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — existing MUI + Redux stack, no new packages
- Architecture: HIGH — clear extension points from existing code
- Pitfalls: MEDIUM — race conditions and timer sync are solvable with standard patterns

**Research date:** 2026-03-27
**Valid until:** 2026-04-26 (30 days — stable domain)
