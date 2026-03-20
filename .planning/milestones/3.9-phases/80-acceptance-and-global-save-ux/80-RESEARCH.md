<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **Save boundary messaging**: The global-impact message must appear before the user commits, not only after save. Message placement should be inline near the Accept action in the AI rewrite dialog. Copy tone should be direct and explicit: accepting here leads to a global bullet update.
- **Draft state labeling**: Pre-save state should be visually labeled as a draft rewrite so users can distinguish draft vs persisted canonical state.
- **Accept flow shape**: Accept should use a two-step flow: user accepts draft, then confirms explicit global save. Confirmation should include both impact text and a preview of the final bullet text being saved. Primary confirmation action label should be `Save Globally`. If confirmation is canceled, keep the draft rewrite in the dialog.
- **Post-save feedback**: On success, show both a snackbar confirmation and an inline saved-state marker near the affected bullet. During save, lock only the accept/confirm path for that rewrite interaction; do not block the whole builder. After successful save, the AI rewrite dialog should auto-close. Inline `saved globally` marker should remain until the user performs another edit on that bullet.
- **Error UX**: Stale-save failure copy should be plain-language and actionable (explain bullet changed, guide user to refresh/regenerate). If source bullet was deleted, close out the save path and guide user to recreate the bullet rather than retrying the same save. Preserve the current edited draft rewrite text on save failures to prevent data loss. Retry/regenerate actions should appear inline in the dialog next to error context.

### Claude's Discretion
- Exact wording of inline helper copy, confirmation body text, and stale/deleted error strings, as long as intent remains explicit and actionable.
- Final visual treatment (chip, badge, callout) for draft and saved markers.
- Whether success snackbar is shown from dialog-level handler or builder-level handler, as long as one canonical success signal is emitted.

### Deferred Ideas (OUT OF SCOPE)
- Resume-specific rewrite apply mode (non-global save).
- Rewrite history browser and rollback UX.
- Multi-bullet batch rewrite and batch global save.
- Real-time push updates to other open sessions.

</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| AI-08 | User can persist an accepted AI rewrite to the database by updating the shared bullet record they own | saveBullet() in useResumeBuilder.ts already handles this - needs confirmation dialog integration |
| AI-10 | User can distinguish generated draft rewrites from the explicit save action that updates the shared bullet everywhere it is used | Needs draft/saved visual markers, two-step confirm flow, and global-impact messaging |
</phase_requirements>

# Phase 80: Acceptance and Global Save UX - Research

**Researched:** 2026-03-14
**Domain:** UI/UX for AI rewrite acceptance flow - confirmation dialogs, status messaging, user feedback
**Confidence:** HIGH

## Summary

This phase implements the user-facing trust boundary for global AI bullet rewrites. The core mechanics (ownership, canonical propagation) were implemented in Phase 79. This phase focuses on making it clear to users when an accepted rewrite will globally update the shared bullet and providing clear success/error feedback.

**Primary recommendation:** Implement a two-step accept flow in `AiRewriteDialog.tsx` with a confirmation dialog showing global impact, then wire `saveBullet()` (already implemented in `useResumeBuilder.ts`) with proper success/error handling. Add visual markers for draft vs. saved state in the bullet row component.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| MUI Dialog | 5.x | Confirmation dialogs | Already used in project |
| Redux Toolkit | 2.x | State management for bulletOverrides | Already in project |
| RTK Query | 2.x | Bullet update mutation | Already in project |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @mui/icons-material | 5.x | Icons for draft/saved markers | Visual distinction |
| showSnackbar | - | Success/error notifications | Already in project |

**Installation:**
No new packages required - all dependencies already exist in project.

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/resumes/
├── components/build-resume/
│   ├── AiRewriteDialog.tsx          # MODIFY - add confirmation step
│   ├── BuildResumeWorkflow.tsx      # MODIFY - handle success/error feedback
│   └── steps/
│       └── ExperienceStep.tsx       # MAY MODIFY - add saved marker to bullet row
├── hooks/
│   └── useResumeBuilder.ts          # ALREADY IMPLEMENTED - saveBullet()
└── redux/
    └── builderSlice.ts              # ALREADY IMPLEMENTED - bulletOverrides
```

### Pattern 1: Two-Step Accept Flow
**What:** User clicks "Accept" in AI rewrite dialog, then sees a confirmation dialog showing global impact before final "Save Globally" action.

**When to use:** When accepting an AI rewrite that will persist to the canonical bullet record.

**Example:**
```typescript
// In AiRewriteDialog.tsx - add confirmation state
const [showConfirm, setShowConfirm] = useState(false);

const handleAccept = () => {
  // First step: show confirmation
  setShowConfirm(true);
};

const handleConfirmSave = async () => {
  // Second step: actually save
  setSaving(true);
  try {
    await onAccept(editedText);
    handleClose();
  } catch (err) {
    setError(err.message);
  } finally {
    setSaving(false);
  }
};

// Confirmation dialog content:
<DialogContent>
  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
    This will update the canonical bullet text. All resumes using this bullet will see the change.
  </Typography>
  <Typography variant="body2" fontWeight={600}>
    Preview: {editedText}
  </Typography>
</DialogContent>
<DialogActions>
  <Button onClick={() => setShowConfirm(false)}>Cancel</Button>
  <Button onClick={handleConfirmSave} variant="contained">Save Globally</Button>
</DialogActions>
```

### Pattern 2: Draft vs Saved Visual Markers
**What:** Display visual indicators to distinguish between AI-generated draft rewrites (not yet saved) and globally saved bullets.

**When to use:** In bullet row rendering within WorkHistorySelector or ExperienceStep.

**Example:**
```typescript
// In bullet row component
const isDraft = Boolean(bulletOverrides[bulletId]);
const isSavedGlobally = bullet.isAiOptimized && !bulletOverrides[bulletId];

<Stack direction="row" spacing={1} alignItems="center">
  <Typography>{displayText}</Typography>
  {isDraft && (
    <Chip label="Draft" size="small" color="info" variant="outlined" />
  )}
  {isSavedGlobally && (
    <Chip label="Saved globally" size="small" color="success" variant="outlined" />
  )}
</Stack>
```

### Pattern 3: Error Handling with Retry/Regenerate
**What:** Handle stale-save and deleted-bullet errors with actionable messaging and inline retry options.

**When to use:** In the accept flow error handling in AiRewriteDialog.

**Example:**
```typescript
// Error detection and messaging
if (error.message.includes('stale')) {
  setError(
    <Box>
      <Typography>This bullet was modified by someone else.</Typography>
      <Button onClick={handleRegenerate} startIcon={<AiIcon />}>
        Regenerate
      </Button>
    </Box>
  );
} else if (error.message.includes('deleted')) {
  setError(
    <Box>
      <Typography>This bullet was deleted. Please recreate it.</Typography>
      <Button onClick={handleClose}>Close</Button>
    </Box>
  );
}
// Preserve editedText on failure to prevent data loss
```

### Anti-Patterns to Avoid
- **Direct save on Accept click:** Never persist the rewrite without explicit confirmation. This breaks user trust.
- **Blocking the entire builder:** Only lock the AI rewrite interaction during save, not the whole UI.
- **Silent discard on cancel:** If user cancels confirmation, keep the draft rewrite visible in the dialog.
- **Hiding error details:** Always show actionable error messages with retry/regenerate options.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Confirmation dialog | Custom modal implementation | MUI Dialog with standard pattern | Already in project, consistent with existing UX |
| State management | New state for bullet overrides | builderSlice.bulletOverrides | Already implemented in Phase 79 |
| Save persistence | Custom API call | useResumeBuilder.saveBullet() | Already implements concurrency control |

**Key insight:** Phase 79 already implemented the core mechanics (ownership contract, canonical propagation, saveBullet function). This phase only adds UI/UX layer on top.

## Common Pitfalls

### Pitfall 1: Missing Global Impact Warning
**What goes wrong:** User accepts rewrite without realizing it affects all resumes using that bullet.
**Why it happens:** Confirmation dialog lacks explicit impact messaging.
**How to avoid:** Include "This updates the canonical bullet for all resumes using it" in confirmation dialog.

### Pitfall 2: Draft Lost on Cancel
**What goes wrong:** User cancels confirmation and draft rewrite disappears.
**Why it happens:** handleClose clears all state including editedText.
**How to avoid:** Only clear draft state on successful save or explicit Revert click.

### Pitfall 3: No Error Recovery
**What goes wrong:** Save fails and user loses their edited rewrite text.
**Why it happens:** Error handling doesn't preserve editedText state.
**How to avoid:** Keep editedText in state even when save fails; show retry button.

### Pitfall 4: Conflicting Markers
**What goes wrong:** Both "Draft" and "Saved globally" markers show simultaneously.
**Why it happens:** Logic doesn't account for override being cleared after save.
**How to avoid:** Check bulletOverrides first (draft), then check isAiOptimized (saved).

## Code Examples

### Existing saveBullet Implementation (already done in Phase 79)
```typescript
// Source: client/src/features/resumes/hooks/useResumeBuilder.ts
const saveBullet = async (bulletId: string, rewrittenText: string) => {
  const currentBullet = workHistory
    .flatMap(wh => wh.bullets || [])
    .find(b => b.id === bulletId);

  try {
    await updateBullet({
      id: bulletId,
      data: {
        text: rewrittenText,
        isAiOptimized: true,
        lastUpdatedAt: currentBullet?.updatedAt,
      },
    }).unwrap();

    await refreshWorkHistory();
    actions.removeBulletOverride(bulletId);
  } catch (error) {
    console.error('Failed to save bullet globally:', error);
    throw error;
  }
};
```

### Existing BulletOverride Type (already done)
```typescript
// Source: client/src/features/resumes/components/build-resume/types.ts
export interface BulletOverride {
  bulletId: string;
  originalText: string;
  rewrittenText: string;
  rationale: string;
  source: 'ai-rewrite';
  timestamp: number;
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Accept immediately saves | Two-step: Accept -> Confirm -> Save Globally | Phase 80 | User trust preserved |
| No visual distinction | Draft/Saved markers on bullet rows | Phase 80 | Clear state visibility |
| Error loses draft | Error preserves draft + retry option | Phase 80 | Data loss prevention |

**Deprecated/outdated:**
- Direct save on Accept: Replaced by two-step confirmation flow

## Open Questions

1. **Should "Accept" button label change to "Accept & Save Globally"?**
   - What we know: Context says two-step flow with Accept then Save Globally
   - What's unclear: Whether Accept button should also mention global save in its label
   - Recommendation: Keep Accept as-is; confirmation dialog is the explicit moment

2. **How long should "Saved globally" marker persist?**
   - What we know: Context says "until user performs another edit on that bullet"
   - What's unclear: What constitutes "another edit" - any edit or just AI rewrite edit?
   - Recommendation: Clear on any bullet text edit, not just AI edits

3. **Should saved marker appear in all resume surfaces (preview, export)?**
   - What we know: AI-12 (Phase 81) covers cross-surface consistency
   - What's unclear: Whether markers should show outside builder
   - Recommendation: Focus on builder UI in Phase 80; cross-surface in Phase 81

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Playwright (existing) |
| Config file | client/tests/visual/*.spec.ts |
| Quick run command | `npx playwright test client/tests/visual/ --grep "ai-rewrite\|accept"` |
| Full suite command | `npx playwright test client/tests/visual/` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| AI-08 | User can persist accepted AI rewrite to database | E2E/Visual | Playwright test for accept -> confirm -> save flow | Needs new file |
| AI-10 | User can distinguish draft from saved state | E2E/Visual | Playwright test verifying draft/saved markers | Needs new file |

### Sampling Rate
- **Per task commit:** Quick visual test for dialog components
- **Per wave merge:** Full visual test suite
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/tests/visual/phase80-ai-rewrite-accept.spec.ts` - covers AI-08, AI-10
- [ ] Framework install: Already exists (Playwright)
- [ ] Test helpers: Existing visual test patterns in client/tests/visual/

## Sources

### Primary (HIGH confidence)
- Context7/MUI v5 Dialog API - confirmation dialog patterns
- Existing codebase: AiRewriteDialog.tsx, BuildResumeWorkflow.tsx, useResumeBuilder.ts, builderSlice.ts
- Project requirements: REQUIREMENTS.md, CONTEXT.md

### Secondary (MEDIUM confidence)
- WebSearch: MUI Dialog confirmation patterns (verified against existing project patterns)

### Tertiary (LOW confidence)
- None required - sufficient project-specific context available

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - all dependencies already in project
- Architecture: HIGH - clear implementation path based on existing code
- Pitfalls: HIGH - identified from codebase analysis and CONTEXT.md constraints

**Research date:** 2026-03-14
**Valid until:** 30 days (stable UI patterns)
