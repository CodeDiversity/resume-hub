# Architecture Research

**Domain:** Resume-builder accepted AI bullet replacement persistence
**Researched:** 2026-03-13
**Confidence:** HIGH

## Standard Architecture

### System Overview

```text
┌─────────────────────────────────────────────────────────────┐
│                     Builder UI Layer                        │
├─────────────────────────────────────────────────────────────┤
│  AiRewriteDialog  BuildResumeWorkflow  Preview / PDF       │
│        │                 │                 │               │
│        └────accept───────┴────hydrate──────┘               │
├─────────────────────────────────────────────────────────────┤
│                   Client State / API Layer                 │
├─────────────────────────────────────────────────────────────┤
│  builderSlice bulletOverrides   RTK Query updateResume     │
│                 │                        │                 │
├─────────────────────────────────────────────────────────────┤
│                    Server Persistence Layer                │
├─────────────────────────────────────────────────────────────┤
│  Resume DTO / Controller  ResumesService  Prisma Resume    │
│                                              record        │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| `AiRewriteDialog` | Generate, compare, edit, and approve a rewrite candidate | Keep the explicit human-in-the-loop accept action as the only path to persistence |
| Builder draft state | Hold current accepted replacement locally for immediate preview | Continue using `bulletOverrides`, but hydrate it from persisted resume data when loading |
| Resume update API | Persist accepted replacements alongside existing resume structure | Extend current `updateResume` DTO/service instead of creating a parallel persistence route |
| Resume render model | Apply saved replacements consistently in preview/PDF/export | Treat persisted accepted rewrite as a resume-local display override for the targeted bullet ID |

## Recommended Project Structure

```text
client/src/features/resumes/
├── components/build-resume/      # Rewrite dialog and workflow entry points
├── redux/                        # Draft state including bullet overrides
├── hooks/                        # Resume builder save/load orchestration
└── utils/                        # Render model and payload mapping

server/src/resumes/
├── resumes.controller.ts         # Existing update endpoint
├── resumes.dto.ts                # DTO extension for persisted accepted rewrites
├── resumes.service.ts            # Validation and Prisma write logic
└── __tests__/                    # Persistence and ownership tests

server/prisma/
└── schema.prisma                 # Resume-local persistence shape
```

### Structure Rationale

- **Client resumes feature:** The accepted rewrite path is a resume-builder concern and should stay colocated with existing builder save/load utilities.
- **Server resumes module:** Persistence belongs with resume ownership and save semantics, not with the AI generation endpoint.
- **Prisma resume schema:** The storage decision is about how `Resume` models user-approved customization, not how AI generates text.

## Architectural Patterns

### Pattern 1: Resume-Local Override Persistence

**What:** Store accepted rewrite data on `Resume`, keyed by bullet ID or embedded in resume selection structure.
**When to use:** When one resume can diverge from the shared bullet library.
**Trade-offs:** Preserves isolation and trust, but requires hydration/mapping logic on load.

**Example:**
```typescript
type PersistedBulletOverride = {
  bulletId: string;
  originalText: string;
  rewrittenText: string;
  source: 'ai-rewrite';
};
```

### Pattern 2: Hydrate Persisted Data Into Existing Draft State

**What:** Convert saved resume-local replacement data into `builderSlice.bulletOverrides` when a resume opens.
**When to use:** When preview/export code already understands the local draft shape.
**Trade-offs:** Minimizes UI churn, but the persisted schema must stay compatible with the in-memory model.

**Example:**
```typescript
dispatch(setDraft({
  ...draftFromResume,
  bulletOverrides: mapPersistedOverridesToDraft(resume.bulletOverrides),
}));
```

### Pattern 3: Reuse Resume Save Pipeline

**What:** Persist accepted replacement data through `updateResume`.
**When to use:** When the saved rewrite is part of the resume artifact itself.
**Trade-offs:** Simpler ownership and invalidation, but the DTO/service must validate the new field carefully.

## Data Flow

### Request Flow

```text
[User accepts rewrite]
    ↓
[AiRewriteDialog onAccept]
    ↓
[builderSlice bulletOverrides updated]
    ↓
[save/update resume action]
    ↓
[Resume DTO + ResumesService]
    ↓
[Prisma updates Resume]
    ↓
[Resume reload hydrates saved overrides]
    ↓
[Preview/PDF renders accepted replacement]
```

### State Management

```text
[Persisted Resume Data]
    ↓ hydrate
[builderSlice bulletOverrides]
    ↓ subscribe
[Preview / PDF / workflow panels]
    ↓ save
[updateResume mutation]
```

### Key Data Flows

1. **Accept and save:** User accepts a rewrite, builder state reflects it immediately, then the resume save pipeline persists it.
2. **Reload and render:** Saved resume data is converted back into local draft override state so preview and PDF behave exactly as before, but durably.

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-10k resumes | Resume-local JSON persistence is sufficient and low-friction |
| 10k-100k resumes | Add stricter payload validation and targeted serialization helpers |
| 100k+ resumes | Reevaluate JSON storage only if querying/reporting on accepted rewrites becomes a product requirement |

### Scaling Priorities

1. **First bottleneck:** Schema drift between persisted override shape and draft shape. Fix with explicit mappers and tests.
2. **Second bottleneck:** Accidental global bullet mutation. Fix with ownership checks and resume-local storage boundaries.

## Anti-Patterns

### Anti-Pattern 1: Treating Accepted Rewrite as a Library Bullet Edit

**What people do:** Update `Bullet.text` directly when the user accepts a rewrite.
**Why it's wrong:** The same bullet can be shared elsewhere, so one resume-tailoring action mutates source evidence globally.
**Do this instead:** Store accepted replacement data on `Resume`.

### Anti-Pattern 2: Mixing Draft-Only and Persisted Semantics

**What people do:** Keep the accepted rewrite only in Redux and assume the regular resume payload already captures it.
**Why it's wrong:** The current resume payload only persists selected IDs and sections, so accepted text vanishes after reload.
**Do this instead:** Add an explicit persisted field plus hydration mapping.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Ollama rewrite endpoint | Unchanged generation step before acceptance | This milestone should not alter model invocation semantics. |
| PostgreSQL via Prisma | Persist accepted replacement data on `Resume` | The new persistence concern is local schema shape, not a new external dependency. |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `AiRewriteDialog` ↔ `BuildResumeWorkflow` | Callback props | Accept/revert contract already exists and should remain the UI boundary. |
| Builder state ↔ Resume API | RTK Query mutation payload | Requires explicit inclusion of persisted accepted rewrite data in the save payload. |
| Resume API ↔ Prisma schema | DTO/service mapping | Must validate ownership and preserve backward compatibility for resumes without saved rewrites. |

## Sources

- `.planning/codebase/ARCHITECTURE.md`
- `.planning/codebase/INTEGRATIONS.md`
- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx`
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`
- `client/src/features/resumes/redux/builderSlice.ts`
- `server/src/resumes/resumes.service.ts`
- `server/prisma/schema.prisma`

---
*Architecture research for: Resume-builder accepted AI bullet replacement persistence*
*Researched: 2026-03-13*
