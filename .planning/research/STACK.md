# Stack Research

**Domain:** Resume-builder AI rewrite persistence
**Researched:** 2026-03-13
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| React | 19.2.0 | Resume builder UI and accepted-rewrite review flow | Already powers the builder workflow; no framework change is needed to add persisted acceptance states. |
| Redux Toolkit | 2.11.2 | Builder draft state and optimistic local acceptance state | Existing `builderSlice` already owns `bulletOverrides`, so it is the right place to bridge local accept/revert behavior with persisted resume data. |
| NestJS + Express | 11.1.14 | Authenticated resume update and validation layer | Existing resume and AI endpoints already live here, so accepted rewrite persistence should extend the current resume API instead of introducing a new service boundary. |
| Prisma + PostgreSQL | 6.19.2 | Resume-level persisted storage | Current resume persistence is already Prisma-backed; the main decision is schema shape, not database technology. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@prisma/client` | 6.19.2 | Persist a resume-local accepted rewrite payload | Use for storing accepted replacement data on `Resume` without mutating the shared `Bullet` library row. |
| `class-validator` | 0.14.3 | Validate any extended resume DTO shape | Use if `UpdateResumeDto` gains a `bulletOverrides` or equivalent persisted field. |
| RTK Query | 2.11.2 ecosystem | Cache invalidation for saved resume refresh | Use existing `updateResume` mutation flow to keep builder, list, and selected resume state consistent after acceptance is saved. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| ESLint 9.39.1 | Guard DTO/client-shape changes | Existing CI already enforces this; no extra lint stack is needed. |
| Vitest 4.0.18 + Jest 30.2.0 | Cover client acceptance/save flow and server persistence rules | Add targeted tests around accepted rewrite persistence, hydration, and non-mutation of source bullets. |

## Installation

```bash
# Core
# No new packages recommended for this milestone.

# Supporting
# Reuse existing React, RTK Query, NestJS, Prisma, and validation packages.

# Dev dependencies
# No new dev dependencies required beyond current test/lint stack.
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Persist accepted rewrite on `Resume` as resume-local data | Overwrite `Bullet.text` globally | Only use global bullet mutation if the product explicitly wants the bullet library itself rewritten everywhere the bullet is reused. That is not the current milestone. |
| Reuse `updateResume` flow | Add a dedicated `accept-ai-rewrite` endpoint | Use a dedicated endpoint only if acceptance needs audit logging, approval metrics, or different authorization rules than normal resume saves. |
| Resume-local JSON structure for overrides | New relational table for accepted rewrites | Use a relational table only if the product later needs analytics/history across many rewrite events or multiple saved versions per bullet. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Mutating `Bullet.text` on accept | A bullet can be reused across resumes/work history contexts; global mutation would silently change source data outside the current resume. | Store the accepted replacement on the `Resume` record. |
| Persisting every AI generation attempt | Storing all transient model output adds schema/API noise without matching the user decision for this milestone. | Persist only the accepted replacement. |
| Adding a new queue/event system | This is synchronous user-driven persistence, not a background AI processing problem. | Keep persistence inside the existing request/response resume save flow. |

## Stack Patterns by Variant

**If accepted rewrites only affect one resume:**
- Use resume-local persisted override data
- Because the current requirement is per-resume replacement, not global evidence editing

**If future milestones need reusable accepted rewrites in the bullet library:**
- Add an explicit "save as library bullet" path later
- Because library mutation and resume mutation have different ownership semantics and should not be merged prematurely

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| `react@19.2.0` | `@reduxjs/toolkit@2.11.2` | Existing builder state flow already uses this combination successfully. |
| `@nestjs/common@11.1.14` | `@prisma/client@6.19.2` | Current resume CRUD stack already uses this combination for persisted resume data. |
| `class-validator@0.14.3` | NestJS DTO validation | Safe fit for extending resume update payloads. |

## Sources

- `.planning/codebase/STACK.md` — current package and framework versions
- `.planning/codebase/ARCHITECTURE.md` — current client/server persistence layers
- `client/src/features/resumes/redux/builderSlice.ts` — existing local `bulletOverrides` state
- `server/prisma/schema.prisma` — current `Resume` and `Bullet` storage model
- `server/src/resumes/resumes.service.ts` — existing persisted resume update path

---
*Stack research for: Resume-builder AI rewrite persistence*
*Researched: 2026-03-13*
