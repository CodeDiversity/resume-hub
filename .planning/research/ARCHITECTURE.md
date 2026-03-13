# Architecture Research

**Domain:** Persisted accepted AI bullet rewrites in an existing resume builder
**Researched:** 2026-03-13
**Confidence:** HIGH

## Standard Architecture

### System Overview

```text
┌─────────────────────────────────────────────────────────────┐
│                    React Resume Builder                     │
├─────────────────────────────────────────────────────────────┤
│  AiRewriteDialog  BuildResumeWorkflow  Preview / PDF        │
│         │                │                │                 │
├─────────┴────────────────┴────────────────┴─────────────────┤
│            Redux draft state + RTK Query mutations          │
├─────────────────────────────────────────────────────────────┤
│         NestJS resume / bullet controllers + services       │
├─────────────────────────────────────────────────────────────┤
│            Prisma models: Resume JSON + Bullet rows         │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| `AiRewriteDialog` | Generate, compare, edit, and confirm a candidate rewrite | Local component state plus callback to builder |
| Builder draft state | Hold transient accepted-but-not-yet-saved override state | `builderSlice` `bulletOverrides` keyed by `bulletId` |
| Resume save path | Persist durable changes and refresh cached resume state | `useResumeBuilder` + `mapDraftToResumePayload` + RTK Query mutation |
| Server persistence layer | Validate and write accepted replacement into database-backed models | NestJS service using Prisma update queries |

## Recommended Project Structure

```text
client/src/features/resumes/
├── components/build-resume/   # Dialog and builder orchestration
├── hooks/                     # Save and draft lifecycle
├── redux/                     # Ephemeral builder state
└── utils/                     # Payload mapping and render-model helpers

server/src/resumes/
├── *.controller.ts            # Authenticated persistence endpoints
├── *.service.ts               # Resume write orchestration
└── dto/                       # Validation contracts

server/prisma/
└── schema.prisma             # Canonical persistence model
```

### Structure Rationale

- **Client resumes feature:** already owns rewrite dialog, builder draft state, preview, and save flow, so persistence changes should stay local to this feature area.
- **Server resumes module:** already owns authenticated resume CRUD, making it the narrowest place to add accepted-rewrite persistence behavior if resume-scoped.
- **Prisma schema:** only change it if product requirements force new persisted concepts beyond updating existing bullet/resume content.

## Architectural Patterns

### Pattern 1: Transient-then-persisted state

**What:** Keep generated AI content transient until the user accepts it, then move it through the normal save path.
**When to use:** Any trust-sensitive AI edit flow.
**Trade-offs:** Slightly more orchestration than immediate persistence, but much safer and clearer for users.

### Pattern 2: Single source of truth after save

**What:** After persistence, invalidate cached resume/bullet queries and rehydrate from server data instead of trusting local override state forever.
**When to use:** Flows where preview state can diverge from durable data.
**Trade-offs:** Requires careful invalidation timing, but prevents drift across refresh and navigation.

### Pattern 3: Explicit model-boundary decision

**What:** Decide early whether the accepted rewrite mutates the shared `Bullet` entity or a resume-scoped copy in `Resume.sections`.
**When to use:** When the same logical content can appear in multiple resumes.
**Trade-offs:** Shared bullet mutation is simpler but may affect more than one resume; resume-scoped persistence is safer for tailoring but requires more model work.

## Data Flow

### Request Flow

```text
[User accepts AI rewrite]
    ↓
[AiRewriteDialog onAccept]
    ↓
[builderSlice bulletOverrides]
    ↓
[Save draft / explicit persistence action]
    ↓
[RTK Query mutation]
    ↓
[NestJS service]
    ↓
[Prisma update]
    ↓
[Invalidate + refetch resume/bullets]
```

### State Management

```text
[bulletOverrides draft state]
    ↓ review/edit
[accepted local rewrite]
    ↓ save
[server-backed resume/bullet state]
    ↓ refetch
[builder rehydration / preview parity]
```

### Key Data Flows

1. **Accept-before-save:** User accepts a rewrite, builder stores it as an override, preview reflects it immediately.
2. **Save-to-database:** Save action converts accepted state into canonical payload updates and writes them through existing API paths.
3. **Reload parity:** Query invalidation reloads the persisted text so preview, PDF, and later sessions show the same bullet.

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| Current single-user builder flows | Current monolith is sufficient; focus on correctness and invalidation. |
| More frequent AI usage | Add targeted rate limiting and retry feedback around AI generation, not new persistence architecture. |
| Multi-device/session usage | Server truth and query invalidation become more important than richer local draft caching. |

### Scaling Priorities

1. **First bottleneck:** State divergence between local overrides and persisted data; fix with deterministic save/refetch flow.
2. **Second bottleneck:** Ambiguous ownership of bullet text across multiple resumes; fix with a clear data-model rule.

## Anti-Patterns

### Anti-Pattern 1: Permanent reliance on `bulletOverrides`

**What people do:** Treat local override state as both review state and persisted truth.
**Why it's wrong:** Refresh or navigation loses the accepted rewrite, causing user-visible inconsistency.
**Do this instead:** Use `bulletOverrides` only for review/draft state and promote accepted content into durable server-backed data.

### Anti-Pattern 2: Persisting AI output without deciding content ownership

**What people do:** Write accepted text somewhere convenient without clarifying whether the bullet is shared across resumes.
**Why it's wrong:** Can silently overwrite other resumes or create hidden duplicate data paths.
**Do this instead:** Make the ownership rule a first-phase requirement and reflect it in API/persistence tests.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Local Ollama rewrite endpoint | Existing authenticated REST request | No new AI integration is needed for persistence. |
| PostgreSQL via Prisma | Existing ORM writes | Reuse current resume/bullet writes rather than introducing another store. |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `AiRewriteDialog` ↔ `BuildResumeWorkflow` | Callback props | Acceptance should remain explicit here. |
| Builder draft ↔ resume save hook | Shared draft object / mutation payload | Persistence must transform accepted overrides into canonical save payloads. |
| Resume service ↔ Prisma models | Service method calls | Must encode the bullet ownership rule consistently. |

## Sources

- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx`
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`
- `client/src/features/resumes/hooks/useResumeBuilder.ts`
- `client/src/features/resumes/utils/sectionMapping.ts`
- `server/src/resumes/resumes.service.ts`
- `server/prisma/schema.prisma`

---
*Architecture research for: persisted accepted AI bullet rewrites*
*Researched: 2026-03-13*
