# Project State: Resume Hub

## Project Reference
**Core Value**: Help tech job seekers create tailored resumes faster and improve their chances through data-driven insights.
**Current Focus**: Milestone v3.0: Sharing, Intelligence & Technical Excellence.

## Current Position
**Phase**: Phase 47: Public Sharing Foundation
**Plan**: 47-05: Share Entry & UX Integration
**Status**: In progress (47-04 complete)

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#007bff', 'edgeLabelBackground':'#ffffff', 'tertiaryColor': '#f4f4f4'}}}%%
graph LR
    P46[Phase 46: Refactor] --> P47[Phase 47: Sharing]
    P47 --> P48[Phase 48: Intelligence]
    
    style P47 fill:#007bff,stroke:#0366d6,color:#fff,stroke-width:2px
```

**Progress (Milestone v3.0)**: [█████████████░░░░░░░] 65%

## Performance Metrics
- **Velocity**: 4 completed plans in current phase execution
- **Quality**: `npm run lint:ci` and `npm run test:ci` passing (519 tests)
- **Health**: Stable; phase 47 sharing foundation active

## Accumulated Context

### Critical Decisions
- **Technical Excellence First**: Prioritized refactoring of `ResumeBuilder` and `ResumePDF` to ensure the core is stable before adding sharing/intelligence features.
- **Privacy by Default**: Public sharing includes PII stripping and `noindex` headers to protect user privacy.
- **Match Transparency**: Decided to provide users with a detailed breakdown of their match score to increase trust and utility.
- **Contract Strictness**: Kept `UpdateResumeSchema.isPublic` as `z.boolean().default(false)` to align with phase contract requirements.
- **Shared Verification Path**: Used targeted TypeScript compilation for `shared` contracts because `shared/` is not currently a standalone npm package.
- **Slug Compatibility**: Added `nanoid@3.3.8` to keep backend slug generation compatible with CommonJS runtime expectations.
- **Collision Handling**: Added bounded retry behavior (3 attempts) for Prisma `P2002` collisions during public slug assignment.
- **Toggle Contract**: Introduced dedicated strict DTO for `PATCH /resumes/:id/public` with only `isPublic` input.
- **404 Privacy Masking**: Public resume lookup returns `NotFoundException` for both missing and private slugs to avoid existence leakage.
- **Public Payload Whitelisting**: Public endpoint uses explicit Prisma field selection (`user.fullName` only) to guarantee PII stripping.
- **Public Route Exposure**: Added unauthenticated client route `/public/resumes/:slug` under `PublicLayout` for slug-based sharing access.
- **Public SEO Privacy**: Added page-level `robots=noindex,nofollow` via `HelmetProvider` + `Helmet` for public resume pages.
- **PDF Contact Privacy**: `PDFLayout` now hides the contact wrapper when all PII fields are missing.

### Todos
- [x] Execute `47-04-PLAN.md`
- [ ] Execute `47-05-PLAN.md`
- [ ] Research specific NLP libraries for N-gram extraction (from research summary)
- [ ] Review PDF export logic for modularization potential

### Blockers
- None.

## Session Continuity
**Last Session**: Completed `47-04-PLAN.md` with TDD task commits, summary, and verification (`npm run lint:ci`, `npm run test:ci`).
**Next Steps**: Execute `47-05-PLAN.md`.
