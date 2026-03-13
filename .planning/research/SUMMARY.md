# Project Research Summary

**Project:** Resume Hub
**Domain:** Resume-builder accepted AI bullet replacement persistence
**Researched:** 2026-03-13
**Confidence:** HIGH

## Executive Summary

This milestone is not a new AI generation feature. The app already generates and locally accepts one-bullet rewrites. The missing capability is durable persistence: once a user accepts a rewrite, that replacement should behave like part of the saved resume and survive refresh, reopen, preview, and export.

The recommended approach is to persist accepted rewrite data on the `Resume` record, not by overwriting the shared `Bullet` row. That keeps source evidence reusable across resumes while allowing one resume to carry a tailored AI-assisted replacement. The main implementation risks are accidental global mutation, draft-only state that disappears after reload, and schema drift between saved data and the builder render model.

## Key Findings

### Recommended Stack

No new infrastructure is needed. The existing React + Redux Toolkit + RTK Query + NestJS + Prisma stack is already sufficient for this feature. The work is primarily a data-shape and ownership problem inside the current resume save/load flow.

**Core technologies:**
- React 19.2.0: builder UI and acceptance review flow
- Redux Toolkit 2.11.2: local accepted replacement state via `bulletOverrides`
- NestJS 11.1.14: authenticated resume update validation and orchestration
- Prisma 6.19.2: durable resume-level storage

### Expected Features

Users expect accepted rewrites to replace the targeted bullet in the current resume, survive reload, and remain explicitly user-approved before save. The differentiator is resume-local persistence: tailored output is durable without contaminating the shared bullet library.

**Must have (table stakes):**
- Persist accepted replacement on the current resume only
- Reload saved replacements back into builder/preview/export
- Keep explicit compare/edit/accept before persistence

**Should have (competitive):**
- Preserve editable accept flow before save
- Support later reversible saved replacements without changing the source bullet library

**Defer (v2+):**
- Full rewrite history
- Global bullet-library promotion
- Multi-bullet batch acceptance

### Architecture Approach

Treat accepted rewrites as resume-local override data. Save them through the existing `updateResume` path, validate ownership on the server, and hydrate them back into the existing `bulletOverrides` draft shape when loading a resume. This reuses the current preview/PDF render pipeline instead of inventing a separate renderer.

**Major components:**
1. Builder UI callbacks — collect explicit user acceptance
2. Resume save/load mapping — translate between persisted override data and local draft state
3. Resume persistence layer — validate and store accepted replacement data on `Resume`

### Critical Pitfalls

1. **Global bullet mutation** — keep accepted rewrites on `Resume`, not `Bullet`
2. **Draft-only acceptance** — add explicit persisted schema and hydration mapping
3. **Unreviewed output persistence** — save only after explicit accept
4. **Shape drift across renderer surfaces** — centralize mapper logic and render-path tests

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 79: Resume-Local Rewrite Persistence Foundation
**Rationale:** The product risk is mostly in data ownership and save semantics, so storage shape and validation come first.
**Delivers:** Resume schema/DTO/service support for accepted rewrite persistence.
**Addresses:** Core persistence and ownership requirements.
**Avoids:** Global bullet mutation and disappearing post-refresh rewrites.

### Phase 80: Builder Save, Hydration, and Render Parity
**Rationale:** Once persistence exists, the builder must round-trip it cleanly through load, preview, export, and user feedback.
**Delivers:** Builder integration, saved-state messaging, hydration mapping, and parity verification across surfaces.
**Uses:** Existing builder slice, resume save flow, and render model.
**Implements:** End-to-end durable accepted rewrite behavior.

### Phase Ordering Rationale

- Storage and validation must precede builder hydration because there is nothing durable to load otherwise.
- The current UI already has compare/edit/accept behavior, so roadmap effort should focus on persistence and parity rather than redesign.
- Separating foundation from workflow integration reduces risk around ownership, regressions, and confusing revert semantics.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 79:** Decide exact persisted shape on `Resume` (`bulletOverrides` field vs structured `selectedBullets` evolution).

Phases with standard patterns (skip research-phase):
- **Phase 80:** Builder save/hydration/parity work follows established local state and RTK Query patterns already used in the app.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Existing stack already supports the feature with no new dependencies |
| Features | HIGH | User intent is narrow and aligns with the shipped v3.8 flow |
| Architecture | HIGH | Current code paths show a clear draft-only gap and a clear extension point |
| Pitfalls | HIGH | Risks are directly visible from the current local-only override model |

**Overall confidence:** HIGH

### Gaps to Address

- Exact persistence shape on `Resume`: settle during roadmap/planning and protect with typed mappers
- Persisted revert semantics: clarify whether v3.9 includes reverting already-saved accepted rewrites or only saving accepted replacements

## Sources

### Primary (HIGH confidence)
- `.planning/PROJECT.md` — current milestone scope and exclusions
- `.planning/MILESTONES.md` — shipped v3.8 AI rewrite behavior
- `.planning/codebase/STACK.md` — current package versions
- `.planning/codebase/ARCHITECTURE.md` — current system layering
- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx` — acceptance UI contract
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` — current draft-only wiring
- `client/src/features/resumes/redux/builderSlice.ts` — local override state model
- `server/prisma/schema.prisma` — current resume vs bullet storage boundary
- `server/src/resumes/resumes.service.ts` — current resume persistence entry point

### Secondary (MEDIUM confidence)
- `.planning/codebase/CONCERNS.md` — known fragile areas and schema concerns
- `.planning/codebase/INTEGRATIONS.md` — confirms no extra external service is needed

### Tertiary (LOW confidence)
- Inference from current implementation — exact persisted shape choice still needs planning confirmation

---
*Research completed: 2026-03-13*
*Ready for roadmap: yes*
