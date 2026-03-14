# Roadmap: Resume Hub

## Completed Milestones

- [v3.8: AI & Resume Enhancement](milestones/v3.8-ROADMAP.md) (2026-03-13)
- [v3.7: Profile UX Refresh](milestones/v3.7-ROADMAP.md) (2026-03-13)
- [v3.6: Multiple Resume Templates](milestones/v3.6-ROADMAP.md) (2026-03-12)

## Current Milestone: v3.9 Global AI Bullet Rewrites

**Goal:** Let users accept an AI rewrite for a bullet and persist that rewrite as the canonical bullet text everywhere it is used without breaking review control or cross-surface consistency.

**Phases:** 3
**Requirements mapped:** 6 / 6
**Coverage:** 100% ✓

| # | Phase | Goal | Requirements | Success Criteria |
|---|-------|------|--------------|------------------|
| 79 | Global Bullet Ownership Contract | Define the canonical ownership and persistence contract for accepted AI rewrites on shared user bullets. | AI-07, AI-11 | 4 |
| 80 | 4/4 | Complete    | 2026-03-14 | 4 |
| 81 | Propagation and Cross-Surface Consistency | Ensure globally updated bullet text propagates correctly to every resume and surface that uses that bullet. | AI-09, AI-12 | 4 |

## Phase Details

### Phase 79: Global Bullet Ownership Contract
**Goal:** Define and implement the canonical persisted representation for accepted AI rewrites on shared user-owned bullets.

**Requirements:** AI-07, AI-11

**Success criteria:**
1. User can accept an AI rewrite for a targeted bullet and the saved system updates the correct canonical bullet identity.
2. Accepted rewrite persistence updates only the owning user's bullet and cannot mutate another user's data.
3. Bullet update paths and shared DTOs can represent accepted AI rewrites without relying on resume-local override state.
4. Automated tests cover bullet ownership, persistence contract, and wrong-target prevention.

**Plans:**
- [ ] 79-01-PLAN.md — Bullet model and ownership enforcement
- [ ] 79-02-PLAN.md — Frontend API and state alignment

### Phase 80: Acceptance and Global Save UX
**Goal:** Preserve the existing trust boundary while making it clear when an accepted rewrite will globally update the shared bullet and when that save succeeds.

**Requirements:** AI-08, AI-10

**Success criteria:**
1. User can explicitly persist an accepted AI rewrite through the bullet save path and have the database update the canonical bullet text.
2. User can still review, edit, accept, and reject AI output before any global persisted bullet change occurs.
3. User can distinguish generated draft state from the explicit global save action through builder feedback and saved-state messaging.
4. Automated tests cover acceptance, confirmation, and global-save feedback behavior for AI rewrites.

**Plans:**
4/4 plans complete
- [x] 80-02-PLAN.md — Draft/saved visual markers
- [x] 80-03-PLAN.md — Error UX for save failures
- [ ] 80-04-PLAN.md — Wire AI rewrite to store local override (gap closure)

### Phase 81: Propagation and Cross-Surface Consistency
**Goal:** Make globally updated bullet text propagate like normal canonical bullet content after reload and across all surfaces that consume those bullets.

**Requirements:** AI-09, AI-12

**Success criteria:**
1. User can reopen any saved resume using the rewritten bullet and still see the updated canonical text in the builder.
2. Updated bullet text renders consistently in builder preview, export, and any other resume surfaces that consume bullet data.
3. Reloading resumes does not duplicate, drop, or misapply globally rewritten bullet text after normal editing flows.
4. Regression coverage proves propagation parity across bullet save, resume reload, and render paths.

**Plans:**
- [ ] 81-01-PLAN.md — Stale override detection and tests
- [ ] 81-02-PLAN.md — Cross-surface consistency verification and tests

## Progress

| Phase | Milestone | Status |
|-------|-----------|--------|
| 1-74 | v1.0 - v3.6 | Complete |
| 75-77 | v3.7 Profile UX Refresh | Complete |
| 78 | v3.8 AI & Resume Enhancement | Complete |
| 79 | v3.9 Global AI Bullet Rewrites - Phase 1 | Complete |
| 80 | v3.9 Global AI Bullet Rewrites - Phase 2 | In Progress |
| 81 | v3.9 Global AI Bullet Rewrites - Phase 3 | Planned |

---

## Next Up

**Phase 81: Propagation and Cross-Surface Consistency** — Ensure globally updated bullet text propagates correctly across all surfaces (builder, preview, PDF, public).

`$gsd-execute-phase 81`

Also available: `$gsd-verify-phase 81`
