# Roadmap: Resume Hub

## Completed Milestones

- [v3.8: AI & Resume Enhancement](milestones/v3.8-ROADMAP.md) (2026-03-13)
- [v3.7: Profile UX Refresh](milestones/v3.7-ROADMAP.md) (2026-03-13)
- [v3.6: Multiple Resume Templates](milestones/v3.6-ROADMAP.md) (2026-03-12)

## Current Milestone: v3.9 Persistent AI Bullet Rewrites

**Goal:** Let users replace an existing resume bullet with an AI rewrite and persist the accepted replacement in the database without breaking review control or cross-surface consistency.

**Phases:** 3
**Requirements mapped:** 6 / 6
**Coverage:** 100% ✓

| # | Phase | Goal | Requirements | Success Criteria |
|---|-------|------|--------------|------------------|
| 79 | Accepted Rewrite Data Contract | Define the canonical resume-owned persistence model for accepted AI bullet replacements and correct bullet targeting. | AI-07, AI-11 | 4 |
| 80 | Builder Persistence UX | Extend the builder save flow so accepted rewrites become explicit saved resume content with clear trust-preserving feedback. | AI-08, AI-10 | 4 |
| 81 | Reload and Render Parity | Ensure persisted accepted rewrites survive reopen and render consistently anywhere saved resume data is used. | AI-09, AI-12 | 4 |

## Phase Details

### Phase 79: Accepted Rewrite Data Contract
**Goal:** Define and implement the canonical persisted representation for accepted AI bullet replacements at the resume layer.

**Requirements:** AI-07, AI-11

**Success criteria:**
1. User can accept an AI rewrite for a targeted bullet and the saved resume model maps that replacement to the correct bullet identity.
2. Accepted rewrite persistence stays resume-specific and does not mutate the shared bullet library used by other resumes.
3. Resume create/update paths and shared DTOs can represent accepted bullet replacements without relying on fragile array-position logic.
4. Automated tests cover the persistence contract and prevent duplicate or wrong-target replacements.

### Phase 80: Builder Persistence UX
**Goal:** Preserve the existing trust boundary while making it clear when an accepted rewrite is draft-only versus saved to the database.

**Requirements:** AI-08, AI-10

**Success criteria:**
1. User can save a resume after accepting an AI rewrite and have that accepted replacement persisted in the database.
2. User can still review, edit, accept, and reject AI output before any persisted resume change occurs.
3. User can distinguish draft acceptance from database save completion through builder feedback and saved-state messaging.
4. Automated tests cover the builder acceptance and save-feedback behavior for persisted rewrites.

### Phase 81: Reload and Render Parity
**Goal:** Make persisted accepted rewrites behave like normal saved resume content after reload and across all saved-resume render paths.

**Requirements:** AI-09, AI-12

**Success criteria:**
1. User can reopen a saved resume and still see previously accepted AI replacements applied to the correct bullets in the builder.
2. Saved accepted rewrites render consistently in builder preview and export surfaces.
3. Reloading a resume does not duplicate, drop, or misapply accepted rewrites after normal editing flows.
4. Regression coverage proves persisted rewrite parity across save, reload, and render paths.

## Progress

| Phase | Milestone | Status |
|-------|-----------|--------|
| 1-74 | v1.0 - v3.6 | Complete |
| 75-77 | v3.7 Profile UX Refresh | Complete |
| 78 | v3.8 AI & Resume Enhancement | Complete |
| 79-81 | v3.9 Persistent AI Bullet Rewrites | Planned |

---

## Next Up

**Phase 79: Accepted Rewrite Data Contract** — Define the canonical persisted replacement model and save contract for accepted AI rewrites.

`$gsd-discuss-phase 79`

Also available: `$gsd-plan-phase 79`
