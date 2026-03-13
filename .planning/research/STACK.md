# Stack Research

**Domain:** Persisting accepted AI bullet rewrites in an existing resume builder
**Researched:** 2026-03-13
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| React | 19.2.0 | Keep the accept/review flow in the existing builder UI | The current rewrite UX already lives in React components and only needs a persistence handoff, not a new client architecture. |
| Redux Toolkit + RTK Query | 2.11.2 | Hold transient rewrite state locally and persist accepted changes through existing resume mutations | The app already separates builder draft state from server writes. This milestone should extend that pattern instead of introducing a second async state model. |
| NestJS + Express | 11.1.14 | Reuse authenticated resume update endpoints and server-side ownership checks | Accepted rewrites should persist through the same resume write boundary already used for builder saves. |
| Prisma + PostgreSQL | Prisma 6.19.2 | Persist the accepted replacement inside existing resume JSON payloads or adjacent resume-managed data | The system already stores resume composition in `Resume.selectedBullets` and `Resume.sections`; this is the right place to anchor persisted accepted rewrites. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@shared/resumes.schema` | local shared package | Extend the resume DTO contract if persisted rewrite metadata is added | Use when the saved resume shape needs explicit typing for override metadata or replacement mapping. |
| Material UI | 7.3.8 | Surface saved-state, accept/reject, and replacement messaging clearly | Use for status feedback only; no new UI framework is needed. |
| Existing AI service modules | local app code | Keep rewrite generation separate from persistence | Use the current `/resumes/ai/bullet-rewrite` flow only for candidate generation, not final persistence. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| ESLint 9.39.1 | Validate DTO, reducer, and component changes | Existing `npm run lint:ci` is sufficient. |
| Vitest 4.0.18 + Jest 30.2.0 | Cover client accept/save flow and server persistence behavior | Add tests around replacement mapping, save payloads, and reload persistence. |
| Prisma Migrate | Apply schema changes only if persistence requires new columns or JSON structure guarantees | Prefer no relational schema expansion unless JSON-based persistence proves insufficient. |

## Installation

```bash
# Core
# No new packages required for the recommended approach

# Supporting
# No new packages required for this milestone

# Dev dependencies
# No new packages required for this milestone
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Persist accepted replacements through existing resume update flow | Add a brand-new AI persistence endpoint that writes bullets directly | Use a dedicated endpoint only if atomic accept-and-save UX becomes a hard requirement in this milestone. |
| Keep transient candidate rewrites in builder draft state | Persist every generated rewrite attempt | Use full history persistence only if product explicitly needs audit/history or reuse of past AI suggestions. |
| Store replacement metadata in resume-managed payloads | Mutate the canonical `Bullet` library record immediately on accept | Use direct bullet mutation only if the product decision changes from "resume-specific rewrite" to "library-wide bullet rewrite." |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| New state libraries like Zustand or React Query rewrites | Duplicates existing builder + RTK Query patterns and increases integration risk | Extend the current builder slice and resume mutation flow |
| A separate AI history table for all suggestions | Conflicts with the user decision to persist accepted rewrites only | Keep unaccepted suggestions ephemeral in client state |
| Automatic server-side bullet mutation on generation | Breaks trust boundaries and makes AI output feel irreversible | Persist only after explicit user acceptance and save |

## Stack Patterns by Variant

**If persistence is resume-specific:**
- Store accepted rewrite state with the resume payload or an equivalent resume-owned structure
- Because the same source bullet may need different wording across different resumes or jobs

**If future scope expands to library-wide replacement:**
- Introduce an explicit bullet update pathway with migration rules for downstream resumes
- Because shared bullet ownership semantics become more important than builder-local draft behavior

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| `@reduxjs/toolkit@2.11.2` | React 19.2.0 | Already used by the builder draft and RTK Query APIs. |
| `@prisma/client@6.19.2` | PostgreSQL + NestJS 11.1.14 | Existing persistence stack already handles resume JSON writes cleanly. |
| `@mui/material@7.3.8` | React 19.2.0 | Suitable for incremental UX changes around save and accept states. |

## Sources

- `.planning/codebase/STACK.md` — current app stack and versions
- `.planning/codebase/ARCHITECTURE.md` — current client/server layering
- `client/src/features/resumes/redux/builderSlice.ts` — existing `bulletOverrides` draft model
- `client/src/features/resumes/hooks/useResumeBuilder.ts` and `client/src/features/resumes/utils/sectionMapping.ts` — existing resume save path
- `server/src/resumes/resumes.service.ts` and `server/prisma/schema.prisma` — existing persistence boundary and schema

---
*Stack research for: Persisting accepted AI bullet rewrites in an existing resume builder*
*Researched: 2026-03-13*
