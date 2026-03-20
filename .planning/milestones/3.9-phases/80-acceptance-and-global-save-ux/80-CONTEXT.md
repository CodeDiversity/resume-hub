# Phase 80: Acceptance and Global Save UX - Context

**Gathered:** 2026-03-14
**Status:** Ready for planning

<domain>
## Phase Boundary

Preserve the existing trust boundary while making it clear when an accepted AI rewrite will globally update the shared bullet and when that save succeeds. This phase covers user-facing acceptance flow, confirmation UX, status messaging, and failure handling for global save. Ownership enforcement, canonical data contract, and propagation mechanics are already decided in Phase 79.

</domain>

<decisions>
## Implementation Decisions

### Area 1: Save boundary messaging
- The global-impact message must appear before the user commits, not only after save.
- Message placement should be inline near the Accept action in the AI rewrite dialog.
- Copy tone should be direct and explicit: accepting here leads to a global bullet update.
- Pre-save state should be visually labeled as a draft rewrite so users can distinguish draft vs persisted canonical state.

### Area 2: Accept flow shape
- Accept should use a two-step flow: user accepts draft, then confirms explicit global save.
- Confirmation should include both impact text and a preview of the final bullet text being saved.
- Primary confirmation action label should be `Save Globally`.
- If confirmation is canceled, keep the draft rewrite in the dialog (no silent discard).

### Area 3: Post-save feedback
- On success, show both a snackbar confirmation and an inline saved-state marker near the affected bullet.
- During save, lock only the accept/confirm path for that rewrite interaction; do not block the whole builder.
- After successful save, the AI rewrite dialog should auto-close.
- Inline `saved globally` marker should remain until the user performs another edit on that bullet.

### Area 4: Error UX
- Stale-save failure copy should be plain-language and actionable (explain bullet changed, guide user to refresh/regenerate).
- If source bullet was deleted, close out the save path and guide user to recreate the bullet rather than retrying the same save.
- Preserve the current edited draft rewrite text on save failures to prevent data loss.
- Retry/regenerate actions should appear inline in the dialog next to error context.

### Claude's Discretion
- Exact wording of inline helper copy, confirmation body text, and stale/deleted error strings, as long as intent remains explicit and actionable.
- Final visual treatment (chip, badge, callout) for draft and saved markers.
- Whether success snackbar is shown from dialog-level handler or builder-level handler, as long as one canonical success signal is emitted.

</decisions>

<specifics>
## Specific Ideas

- User trust model: `generate draft -> review/edit -> accept -> explicit Save Globally -> success marker`.
- No hidden persistence: generated or accepted draft text alone is never equivalent to canonical global save.
- Confirmation should remove ambiguity about scope by showing that all resumes using this bullet are affected.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx`: current rewrite/compare/edit/accept UI and loading/error states; primary surface for save-boundary and confirmation UX.
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`: orchestrates `onAccept`, global save snackbar, and dialog lifecycle.
- `client/src/features/resumes/hooks/useResumeBuilder.ts`: contains `saveBullet` orchestration, bullet update mutation, work-history refresh, and local override cleanup.
- `client/src/features/resumes/redux/builderSlice.ts`: maintains reversible `bulletOverrides` draft state and provides remove/clear actions.
- `client/src/features/resumes/components/WorkHistorySelector.tsx`: existing bullet-row rendering path for showing draft/saved markers.

### Established Patterns
- Builder uses explicit user actions and visible feedback via snackbar for success/failure events.
- AI rewrite flow already separates generation from acceptance and supports manual edit before accept.
- Save path already refreshes canonical bullet data and clears local override after successful global update.
- Error handling currently surfaces inline `Alert` states in the dialog, which can host retry/regenerate actions.

### Integration Points
- Add explicit global-impact helper copy and draft-state labeling inside `AiRewriteDialog` at accept decision point.
- Introduce confirmation checkpoint in accept path before invoking `saveBullet`.
- Keep `saveBullet` as the canonical persistence call; enhance calling UI with per-decision-point loading locks and post-save marker behavior.
- Ensure inline saved marker and draft marker states stay consistent with `bulletOverrides` lifecycle and post-save override removal.

</code_context>

<deferred>
## Deferred Ideas

- Resume-specific rewrite apply mode (non-global save).
- Rewrite history browser and rollback UX.
- Multi-bullet batch rewrite and batch global save.
- Real-time push updates to other open sessions.

</deferred>

---

*Phase: 80-acceptance-and-global-save-ux*
*Context gathered: 2026-03-14*
