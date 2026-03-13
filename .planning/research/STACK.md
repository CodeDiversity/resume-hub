# Stack Research

**Domain:** Persisted accepted AI bullet rewrites in an existing resume builder
**Researched:** 2026-03-13
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| React | 19.2.0 | Builder UI state and accept/save workflow | Already owns the rewrite dialog and resume builder flow; no new UI framework is needed. |
| Redux Toolkit | 2.11.2 | Ephemeral rewrite draft state before confirmation | Existing `builderSlice` already models reversible `bulletOverrides`, which remains the right place for pre-save AI state. |
| NestJS + Prisma + PostgreSQL | NestJS 11.1.14 / Prisma 6.19.2 | Persist accepted replacements through authenticated resume and bullet mutations | Current server stack already supports validated updates and database writes; the milestone should extend these paths instead of adding a new persistence layer. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| RTK Query | bundled with RTK 2.11.2 | Resume and bullet mutation invalidation | Use to refresh resume/bullet data after accepted rewrite persistence so builder and dashboard stay consistent. |
| Zod shared schemas | current workspace version | Contract safety for AI request/response | Keep using shared schema validation for generation responses; no new response contract is needed for persistence if acceptance stays separate. |
| class-validator DTOs | 0.14.3 | Server-side validation for resume or bullet updates | Extend existing DTO-backed update paths if persistence needs new payload shape. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| Prisma schema + migrations | Data model changes when necessary | Prefer no schema migration if accepted rewrite can overwrite existing `Bullet.text`; only add schema if audit/history becomes a hard requirement later. |
| Jest / Vitest | Regression coverage | Add tests around acceptance persistence, save/reload behavior, and invalidation rather than introducing new tooling. |

## Installation

```bash
# Core
# No new packages required for this milestone

# Supporting
# No new packages required for this milestone

# Dev dependencies
# No new packages required for this milestone
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Persist accepted rewrite through existing bullet/resume update paths | Add a dedicated AI rewrite history table now | Use a separate table only if product scope expands to audit trails, suggestion history, or multi-version restore across sessions. |
| Keep `bulletOverrides` as client-only review state | Persist pending AI drafts in Redux persistence or database | Use persisted drafts only if users explicitly need to leave mid-review and resume unfinished AI comparisons later. |
| Reuse current authenticated REST endpoints | Add websocket/event-driven sync | Consider only if concurrent multi-user editing or live collaboration becomes a requirement. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| New AI persistence store for every generated suggestion | Expands scope, creates cleanup problems, and conflicts with the accepted-only product decision | Persist only the accepted replacement through current resume/bullet data paths |
| Separate frontend-only “saved AI bullet” cache | Risks divergence from database truth on refresh and across devices | Invalidate and refetch server-backed resume/bullet queries after save |
| Schema changes for prompt/response logging in v3.9 | Adds compliance and retention concerns without user-facing value for this milestone | Keep generation transient and store only the accepted text change |

## Stack Patterns by Variant

**If accepted rewrite replaces the canonical bullet text:**
- Update the `Bullet` record and any resume payload that references that bullet
- Because the app already treats bullet IDs as canonical content references across resumes and work history

**If accepted rewrite should affect only one resume instance:**
- Store replacement text in resume-scoped JSON rather than mutating the shared bullet library
- Because per-resume customization avoids changing the source library for other resumes, but this requires clearer data-model work and should be made explicit in requirements

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| `@reduxjs/toolkit@2.11.2` | React 19.2.0 | Existing RTK Query invalidation fits the persistence flow. |
| `@prisma/client@6.19.2` | PostgreSQL current deployment | Existing JSON and relational writes are sufficient for accepted rewrite persistence. |
| `@nestjs/common@11.1.14` | class-validator 0.14.3 | DTO validation remains the right guardrail for any persistence endpoint changes. |

## Sources

- Local codebase: `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx` — acceptance is currently local-only
- Local codebase: `client/src/features/resumes/hooks/useResumeBuilder.ts` — existing save path persists resume updates
- Local codebase: `client/src/features/resumes/utils/sectionMapping.ts` — current resume payload mapping seam
- Local codebase: `server/src/resumes/resumes.service.ts` and `server/prisma/schema.prisma` — existing persistence model and update capability

---
*Stack research for: persisted accepted AI bullet rewrites*
*Researched: 2026-03-13*
