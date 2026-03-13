# Project Research Summary

**Project:** Resume Hub
**Domain:** Persisted accepted AI bullet rewrites for a resume builder
**Researched:** 2026-03-13
**Confidence:** HIGH

## Executive Summary

This milestone is not a new AI generation problem. Resume Hub already ships single-bullet rewrite generation, compare/edit/accept UI, and builder-local override rendering. The new work is to turn an accepted rewrite into canonical saved resume data without breaking trust, resume isolation, or cross-surface consistency.

The recommended approach is to keep AI generation ephemeral and preserve the existing accept/edit review boundary, then persist only accepted replacements through the current resume save pipeline. That means the critical architecture work is defining one stable resume-owned replacement representation, mapping builder draft state into it on save, and hydrating preview/export/reload from the same source of truth.

The main risks are identity drift, accidental global bullet mutation, and partial-surface persistence where only one view reflects the saved rewrite. The roadmap should therefore start with data contract decisions, then add builder persistence UX, and finish with cross-surface parity and verification.

## Key Findings

### Recommended Stack

No new packages are required for the scoped milestone. The existing React + Redux Toolkit + RTK Query + NestJS + Prisma stack already contains the correct persistence boundary.

**Core technologies:**
- React 19.2.0: continue to host accept/review UI in the existing builder
- Redux Toolkit 2.11.2: keep transient rewrite state local until explicit save
- NestJS 11.1.14 + Prisma 6.19.2: persist accepted replacements through the current resume update flow

### Expected Features

Users expect "rewrite this bullet" to behave like a targeted replacement, not a duplicate or a temporary preview that disappears later.

**Must have (table stakes):**
- Replace the targeted bullet as the accepted saved version for that resume
- Persist accepted rewrites across refresh, reopen, preview, and export
- Preserve explicit accept/reject control and clear saved-state feedback

**Should have (competitive):**
- Resume-specific persistence so one tailored rewrite does not leak into other resumes
- Editable accepted rewrite before save

**Defer (v2+):**
- Saved suggestion history
- Multiple saved rewrite variants per bullet
- Library-wide promotion of accepted rewrites

### Architecture Approach

Keep candidate generation in `AiRewriteDialog` and `resume-ai.service`, but move canonical persistence through the existing resume create/update path. The major components are:

1. Builder accept/review UI: generates and stages accepted rewrites
2. Draft-to-resume mapping layer: converts accepted overrides into persisted resume data
3. Resume persistence + hydration/render layer: saves and reloads accepted replacements consistently across builder, preview, and export

### Critical Pitfalls

1. **Draft-persisted identity drift** — persist by stable `bulletId`, not array position
2. **Silent AI overwrite** — keep generation ephemeral and save only after explicit user-controlled acceptance/save
3. **Wrong ownership layer** — persist at the resume boundary, not by mutating shared bullet records
4. **Partial surface persistence** — update hydration, preview, and export together using one canonical representation

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 79: Accepted Rewrite Data Contract
**Rationale:** Persistence semantics and ownership decisions must be fixed before UI or save behavior can be reliable.
**Delivers:** Canonical persisted replacement model, DTO/payload updates, and save/load contract
**Addresses:** Stable source bullet identity and resume-owned persistence
**Avoids:** Draft-persisted identity drift and wrong ownership layer

### Phase 80: Builder Persistence UX
**Rationale:** Once the contract exists, the builder can translate accepted rewrites into saved resume data with clear user feedback.
**Delivers:** Save path integration, messaging updates, and persisted accept/reject behavior
**Uses:** Existing builder slice, resume mutations, and snackbar patterns
**Implements:** Draft-to-persistence mapping and trust-preserving UX

### Phase 81: Cross-Surface Parity and Verification
**Rationale:** Persisted rewrites are not complete until reload, preview, and export all honor the same saved representation.
**Delivers:** Hydration parity, preview/export parity, and regression verification

### Phase Ordering Rationale

- Data ownership and canonical representation come first because every later behavior depends on them.
- Builder UX comes second because it needs a stable persistence target.
- Cross-surface parity and verification come last because they validate the final saved representation everywhere users consume a resume.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 79:** Decide the exact persisted shape for resume-owned replacements versus inline bullet text mutation

Phases with standard patterns (skip research-phase):
- **Phase 80:** Existing builder save and feedback patterns are already established
- **Phase 81:** Hydration and render parity work follows normal regression-hardening patterns

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Existing stack and save boundary are already in place |
| Features | HIGH | User request and shipped v3.8 behavior make scope clear |
| Architecture | HIGH | Relevant client/server save paths are visible in the codebase |
| Pitfalls | HIGH | Risks are concrete and tied to observable builder/save/render flows |

**Overall confidence:** HIGH

### Gaps to Address

- Exact persisted data shape still needs a milestone requirement decision: inline replacement text inside resume payload versus a dedicated replacement metadata field
- Revert-after-save behavior should be made explicit during requirements so roadmap phases can verify the intended UX

## Sources

### Primary (HIGH confidence)
- `.planning/codebase/STACK.md` — current versions and runtime stack
- `.planning/codebase/ARCHITECTURE.md` — current layering
- `client/src/features/resumes/redux/builderSlice.ts` — current accepted rewrite draft model
- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx` — current acceptance UI
- `client/src/features/resumes/hooks/useResumeBuilder.ts` and `server/src/resumes/resumes.service.ts` — current save boundary

### Secondary (MEDIUM confidence)
- `.planning/MILESTONES.md` — shipped v3.8 AI rewrite scope
- `.planning/codebase/INTEGRATIONS.md` — datastore and auth boundary summary

### Tertiary (LOW confidence)
- None

---
*Research completed: 2026-03-13*
*Ready for roadmap: yes*
