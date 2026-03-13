# Architecture Research

**Domain:** Persisting accepted AI bullet rewrites in an existing resume builder
**Researched:** 2026-03-13
**Confidence:** HIGH

## Standard Architecture

### System Overview

```text
┌─────────────────────────────────────────────────────────────┐
│                    Client Builder Layer                     │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌───────────────────────────────┐   │
│  │ AiRewriteDialog  │  │ BuildResumeWorkflow / Preview │   │
│  └────────┬─────────┘  └──────────────┬────────────────┘   │
│           │                           │                    │
├───────────┴───────────────────────────┴────────────────────┤
│                 Draft + Mutation Boundary                  │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────┐   │
│  │ builderSlice + useResumeBuilder + section mapping    │   │
│  └──────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│                    Server Persistence Layer                 │
│  ┌──────────────┐  ┌──────────────────┐  ┌──────────────┐  │
│  │ AI rewrite   │  │ resumes service  │  │ Prisma resume│  │
│  │ endpoint     │  │ update/create    │  │ JSON storage │  │
│  └──────────────┘  └──────────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| `AiRewriteDialog` | Generate, compare, edit, and accept a candidate rewrite | Local UI state plus existing `rewriteBullet()` service call |
| Builder draft layer | Hold transient candidate replacements and translate them into persisted resume data | `builderSlice`, `useResumeBuilderDraft`, and DTO mapping utilities |
| Resume persistence layer | Save and reload the canonical resume representation with accepted replacements applied | Existing `updateResume` / `createResume` NestJS + Prisma flow |

## Recommended Project Structure

```text
client/src/features/resumes/
├── components/build-resume/      # Accept/review UI and builder workflow
├── redux/                        # Draft-local rewrite state and actions
├── hooks/                        # Save orchestration via resume mutations
└── utils/                        # Draft-to-resume payload mapping and render model

server/src/resumes/
├── dto/                          # Resume update contract if new persisted fields are needed
├── resumes.service.ts            # Resume persistence boundary
└── resume-ai.service.ts          # Candidate generation only, not persistence

server/prisma/
└── schema.prisma                 # Resume persistence schema if the saved shape changes
```

### Structure Rationale

- **`client/src/features/resumes/`:** The feature already owns builder state, preview rendering, and save orchestration. Accepted rewrite persistence belongs here, not in a new generic AI module.
- **`server/src/resumes/`:** Resume persistence should stay inside the existing resume ownership boundary so authorization and save semantics remain consistent.
- **`server/prisma/`:** Schema changes should be minimal and driven only by the persisted resume shape chosen for accepted replacements.

## Architectural Patterns

### Pattern 1: Draft-Then-Persist Boundary

**What:** Keep AI generation and user editing in ephemeral client draft state, then serialize only accepted changes into the resume save payload.
**When to use:** When AI output must remain user-controlled and reversible before save.
**Trade-offs:** Preserves trust and UX clarity, but requires a clean mapping from transient override state to persisted resume shape.

**Example:**
```typescript
const handleAcceptAiRewrite = (override: BulletOverride) => {
  actions.setBulletOverride(override);
};

const payload = mapDraftToResumePayload(draft, 'update');
await updateResume({ id: resume.id, data: payload }).unwrap();
```

### Pattern 2: Resume-Owned Replacement Mapping

**What:** Persist accepted rewrite information at the resume layer rather than mutating the shared bullet library.
**When to use:** When the same bullet can be tailored differently per resume or job.
**Trade-offs:** Slightly more complexity in resume rendering, but avoids leaking a rewrite across unrelated resumes.

**Example:**
```typescript
type PersistedReplacement = {
  bulletId: string;
  rewrittenText: string;
  originalText: string;
};
```

### Pattern 3: Single Save Path for Canonical Data

**What:** Funnel persisted accepted rewrites through the existing resume create/update flow instead of adding a second persistence contract.
**When to use:** When the builder already has a save boundary and resume ownership checks.
**Trade-offs:** Simpler consistency model, but requires DTO and render-path updates to honor the persisted format everywhere.

## Data Flow

### Request Flow

```text
[User accepts AI rewrite]
    ↓
[AiRewriteDialog] → [builderSlice override state] → [useResumeBuilder save]
    ↓                           ↓                           ↓
[Preview updates] ← [payload mapping] ← [PUT /resumes/:id] ← [Prisma resume update]
```

### State Management

```text
[builderSlice.draft]
    ↓ (subscribe)
[BuildResumeWorkflow / Preview]
    ←→ [accept/edit/revert actions]
    → [mapDraftToResumePayload]
    → [RTK Query resume mutation]
```

### Key Data Flows

1. **Candidate rewrite flow:** `AiRewriteDialog` calls `/resumes/ai/bullet-rewrite`, receives a candidate, and stores accept/edit state in `bulletOverrides`.
2. **Persistence flow:** Save logic translates accepted override state into the canonical resume payload and sends it through `updateResume`.
3. **Hydration flow:** Resume load reconstructs builder state from persisted resume data so preview/export show the accepted replacement after reload.

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-1k users | Current monolith and JSON-backed resume persistence are sufficient |
| 1k-100k users | Optimize save payload size and render transforms before adding new services |
| 100k+ users | Consider normalizing persisted rewrite metadata only if resume JSON reads/writes become a measurable bottleneck |

### Scaling Priorities

1. **First bottleneck:** Inconsistent hydration across preview/export/builder reload, fix by defining one canonical persisted replacement shape.
2. **Second bottleneck:** Large resume JSON payload drift, fix by keeping persisted rewrite metadata minimal and scoped to accepted replacements only.

## Anti-Patterns

### Anti-Pattern 1: Dual Source of Truth

**What people do:** Keep accepted rewrites in `bulletOverrides` while also partially mutating saved resume data.
**Why it's wrong:** Reload behavior becomes nondeterministic and preview/export may disagree with saved content.
**Do this instead:** Define one canonical persisted representation and derive draft state from it on hydration.

### Anti-Pattern 2: Library-Wide Mutation by Accident

**What people do:** Update the shared `Bullet.text` record when a user accepts a rewrite in one resume.
**Why it's wrong:** Other resumes and work-history contexts can be unintentionally changed.
**Do this instead:** Keep accepted replacement ownership at the resume level unless the product explicitly chooses global bullet editing.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Local Ollama rewrite service | Candidate generation via existing authenticated endpoint | Keep this read-like generation step separate from persistence. |
| PostgreSQL via Prisma | Resume save/update through existing ORM writes | No new datastore is required for the scoped milestone. |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `AiRewriteDialog` ↔ builder draft | Direct callback + Redux slice actions | Acceptance should remain local until explicit save. |
| builder draft ↔ resume DTO mapping | Direct utility function | This is the key translation layer for persisted replacements. |
| client resume mutation ↔ `ResumesService` | Existing RTK Query / fetch API | Prefer extending current DTOs over inventing a new persistence endpoint. |
| `ResumesService` ↔ Prisma `Resume` model | Direct ORM write | Persist accepted rewrites alongside resume-owned composition data. |

## Sources

- `.planning/codebase/ARCHITECTURE.md`
- `.planning/codebase/INTEGRATIONS.md`
- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx`
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`
- `client/src/features/resumes/redux/builderSlice.ts`
- `client/src/features/resumes/hooks/useResumeBuilder.ts`
- `client/src/features/resumes/utils/sectionMapping.ts`
- `server/src/resumes/resumes.service.ts`
- `server/prisma/schema.prisma`

---
*Architecture research for: Persisting accepted AI bullet rewrites in an existing resume builder*
*Researched: 2026-03-13*
