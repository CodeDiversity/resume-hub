# Research Summary

**Milestone:** v3.9 Persistent AI Bullet Rewrites
**Summarized:** 2026-03-13

## Key Findings

### Stack additions

- No new packages are required for v3.9.
- The existing React + Redux Toolkit + RTK Query + NestJS + Prisma stack already supports the feature.
- The main implementation decision is not tooling, but where accepted rewrite ownership lives:
  - mutate the canonical `Bullet.text`, or
  - persist resume-scoped replacement data.

### Feature table stakes

- Accepting an AI rewrite must lead to durable saved content, not only draft preview changes.
- Refresh, reopen, preview, and export must all reflect the persisted accepted rewrite.
- Users must retain explicit control through review, accept/reject, and clear saved-state feedback.

### Recommended architecture

- Keep generated rewrites transient in `bulletOverrides` until the user accepts them.
- Convert accepted state into canonical persisted data through the normal save path.
- Invalidate and refetch affected resume/bullet queries after persistence so all surfaces reflect database truth.

### Watch out for

- Treating `bulletOverrides` as if it were durable state.
- Implementing persistence before deciding whether bullets are shared globally or resume-specific.
- Showing “applied” feedback that implies a database save when the change is still local-only.

## Recommended Build Order

1. Decide and document the bullet ownership model for accepted rewrites.
2. Implement persistence through the existing resume/bullet save path.
3. Refresh all affected client surfaces after save.
4. Add regression tests for save, reload, and cross-resume behavior.

## Suggested Milestone Boundaries

### In scope

- Single-bullet accepted rewrite persistence
- Save/reload parity
- Clear draft-vs-saved feedback

### Out of scope

- Persisting every generated suggestion
- Multi-bullet or section-wide rewrites
- Rewrite history/version timelines

---
*Research summary for v3.9 Persistent AI Bullet Rewrites*
