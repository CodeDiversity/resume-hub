# Phase 79: Global Bullet Ownership Contract - Context

**Gathered:** 2026-03-13
**Status:** Ready for planning

<domain>
## Phase Boundary

Define the canonical ownership and persistence contract for accepted AI rewrites on shared user-owned bullets. This phase covers what record changes when a rewrite is accepted, who is allowed to persist that change, and how canonical bullet updates propagate across resumes that use that bullet. Resume-specific override behavior, rewrite history, and rollback remain outside this phase.

</domain>

<decisions>
## Implementation Decisions

### Canonical ownership
- Accepting and saving an AI rewrite should update the canonical owned `Bullet` record itself.
- The canonical bullet text should be the latest saved text, whether it came from an AI rewrite or a later manual edit.
- Phase 79 should not introduce a separate AI-managed persistence layer for accepted rewrites.
- Phase 79 should not store prior bullet text as part of the v1 canonical contract.

### Global propagation
- Once the save succeeds, every resume that uses that bullet should converge on the updated canonical bullet text.
- The current builder session should reflect the saved bullet update immediately after the save succeeds.
- Other open views or sessions can pick up the updated bullet text on their next normal refetch or reload rather than through live push behavior.
- Resumes should not keep detached older copies of the same bullet after a canonical rewrite.

### Ownership and safety rules
- Only the authenticated owner of a bullet can persist an accepted AI rewrite for that bullet.
- If the bullet text changed after the AI suggestion was generated but before the user saves, the save should fail clearly and ask the user to retry from the latest bullet state.
- If the source bullet was deleted before save, the save should fail clearly rather than silently creating a replacement bullet.
- A rewrite by one user must never affect another user's bullet, even if the text is identical.

### Claude's Discretion
- Exact stale-save wording and error copy when the canonical bullet changed or was deleted before save.
- Whether the current builder swaps from draft override state to refreshed canonical bullet data immediately or through a tightly-coupled invalidation/refetch step.
- Exact internal DTO shape used to carry accepted AI rewrite state into the bullet update path, as long as the canonical record remains the owned bullet.

</decisions>

<specifics>
## Specific Ideas

- "If you rewrite a bullet, rewrite it everywhere."
- The product behavior should stay simple: one canonical bullet, updated globally for that user.
- Review and acceptance still matter; the global update should never happen automatically on suggestion generation.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx`: already handles generate/compare/edit/accept for one bullet at a time.
- `client/src/features/resumes/redux/builderSlice.ts`: currently stores reversible draft-only `bulletOverrides`, which is the state boundary this phase is intentionally moving away from for accepted saves.
- `client/src/features/resumes/hooks/useResumeBuilder.ts`: already owns builder save orchestration and currently saves resume draft data separately from bullet-library updates.
- `client/src/services/bullets.ts` and `client/src/features/bullets/bulletsApi.ts`: existing owned-bullet update path already exists via `PATCH /bullets/:id`.
- `server/src/bullets/bullets.service.ts` and `server/src/bullets/bullets.controller.ts`: existing authenticated bullet ownership boundary can anchor the canonical rewrite save.
- `client/src/features/resumes/utils/resumeRenderModel.ts`: render paths currently derive visible text from canonical bullet data plus optional draft overrides.

### Established Patterns
- Builder-local AI help is already user-invoked, editable before acceptance, and trust-preserving.
- Canonical bullet data already has a dedicated CRUD path separate from resume persistence.
- Resume rendering already uses shared bullet IDs, which supports global propagation when the canonical bullet text changes.
- The current app favors explicit save boundaries rather than silent background persistence.

### Integration Points
- Accepted AI rewrite save should connect to the existing bullet update pathway rather than resume-local `selectedBullets` or `sections` persistence.
- Draft-only `bulletOverrides` still exist as the pre-save review state, but accepted global save should resolve into canonical bullet updates.
- Resume builder, preview, and export paths should continue to read canonical bullet data after the save boundary rather than inventing a second long-lived source of truth.

</code_context>

<deferred>
## Deferred Ideas

- Resume-specific AI override behavior instead of global bullet mutation.
- Persisted rewrite history or restore-to-previous-text support.
- Live push updates to other open sessions instead of normal refetch/reload propagation.
- Batch rewriting multiple bullets at once.

</deferred>

---

*Phase: 79-global-bullet-ownership-contract*
*Context gathered: 2026-03-13*
