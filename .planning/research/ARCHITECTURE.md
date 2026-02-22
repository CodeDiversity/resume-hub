# Architecture Research

**Domain:** Resume Builder + Job Tracker SaaS
**Researched:** 2026-02-22
**Confidence:** MEDIUM

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                        │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   Landing   │  │   Dashboard │  │  Resume Editor UI   │  │
│  │    Page     │  │    Views    │  │  (Bullet Selection) │  │
│  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘  │
│         │                │                     │              │
│  ┌──────┴──────┐  ┌──────┴──────┐  ┌──────────┴──────────┐   │
│  │ Job Tracker │  │ Bullet Lib  │  │  JD Parser UI       │   │
│  │    Views    │  │    Views    │  │  (Coverage Score)   │   │
│  └─────────────┘  └─────────────┘  └─────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│                      API GATEWAY / ROUTER                    │
├─────────────────────────────────────────────────────────────┤
│                      BUSINESS LOGIC LAYER                    │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐   │
│  │   Auth      │  │   Bullet    │  │   Job/Application  │   │
│  │  Service    │  │  Service    │  │      Service       │   │
│  └─────────────┘  └─────────────┘  └─────────────────────┘   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐   │
│  │   Resume    │  │     JD      │  │   Analytics        │   │
│  │  Assembler  │  │  Parser     │  │   Service          │   │
│  └─────────────┘  └─────────────┘  └─────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│                       DATA LAYER                             │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐   │
│  │  User Store │  │  Bullet     │  │  Application       │   │
│  │  (Auth)     │  │  Library    │  │     Store          │   │
│  └─────────────┘  └─────────────┘  └─────────────────────┘   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐   │
│  │  Resume     │  │  Job Desc   │  │   Analytics        │   │
│  │  Templates  │  │   Store     │  │   Store            │   │
│  └─────────────┘  └─────────────┘  └─────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| Auth Service | User registration, login, session management, password reset | JWT-based auth, bcrypt for hashing, refresh tokens |
| Bullet Service | CRUD operations for resume bullets, tagging, versioning | REST/GraphQL API, optimistic updates on client |
| Job/Application Service | Job postings, application status tracking, stage transitions | State machine for pipeline stages, timestamps for history |
| Resume Assembler | Combine bullets into resume format, ordering, section management | Template engine, real-time preview |
| JD Parser | Extract keywords from job descriptions, calculate match scores | Keyword extraction, TF-IDF or embedding-based matching |
| Analytics Service | Track application outcomes, calculate success metrics, generate insights | Event tracking, aggregations, trend analysis |

## Recommended Project Structure

```
src/
├── auth/                    # Authentication module
│   ├── routes.ts           # Auth endpoints (login, register, logout)
│   ├── service.ts         # Auth business logic
│   ├── middleware.ts      # Auth guards, token validation
│   └── types.ts           # Auth types and interfaces
├── bullets/                # Bullet library module
│   ├── routes.ts          # Bullet CRUD endpoints
│   ├── service.ts         # Bullet business logic (create, edit, tag)
│   ├── repository.ts      # Data access layer
│   └── types.ts           # Bullet types
├── jobs/                   # Job tracker module
│   ├── routes.ts          # Job/application endpoints
│   ├── service.ts         # Job CRUD, stage transitions
│   ├── repository.ts      # Data access layer
│   ├── state-machine.ts   # Application stage logic
│   └── types.ts           # Job and application types
├── resumes/                # Resume builder module
│   ├── routes.ts          # Resume endpoints
│   ├── service.ts         # Resume assembly, export
│   ├── templates/         # Resume templates
│   ├── pdf-generator.ts   # PDF export logic
│   └── types.ts           # Resume types
├── jd-parser/              # Job description analysis
│   ├── parser.ts          # JD text parsing
│   ├── keywords.ts        # Keyword extraction
│   ├── matcher.ts         # Bullet-to-JD matching
│   └── types.ts           # Parser types
├── analytics/              # Analytics and insights
│   ├── service.ts         # Metrics calculation
│   ├── tracker.ts         # Event tracking
│   └── types.ts           # Analytics types
├── shared/                 # Shared utilities
│   ├── db.ts              # Database connection
│   ├── errors.ts          # Error handling
│   ├── validation.ts      # Input validation
│   └── types.ts           # Common types
└── api/                    # API entry point
    ├── index.ts           # Server setup
    └── router.ts          # Main router composition
```

### Structure Rationale

- **`auth/`:** Isolated auth logic keeps security concerns separate from business logic. Easy to swap auth providers.
- **`bullets/`, `jobs/`, `resumes/`:** Domain-driven modules with clear boundaries. Each has its own routes, service, and repository.
- **`jd-parser/`:** Separated because it's a distinct domain concern (text analysis) that could be extracted or replaced.
- **`shared/`:** Database connection, common types, and utilities used across modules. Single source of truth.
- **`api/`:** Thin orchestration layer that composes domain modules into HTTP endpoints.

## Architectural Patterns

### Pattern 1: Repository Pattern

**What:** Abstracts data access behind repository interfaces. Domain services talk to repositories, not directly to the database.

**When to use:** When you want testability and the ability to swap database implementations.

**Trade-offs:**
- Pro: Easy to mock in tests, clean separation of concerns
- Con: Extra layer of indirection, can be overkill for simple apps

**Example:**
```typescript
// Repository interface
interface BulletRepository {
  findByUserId(userId: string): Promise<Bullet[]>;
  create(bullet: Bullet): Promise<Bullet>;
  update(id: string, bullet: Partial<Bullet>): Promise<Bullet>;
  delete(id: string): Promise<void>;
}

// Service uses repository
class BulletService {
  constructor(private repo: BulletRepository) {}

  async createBullet(userId: string, content: string) {
    const bullet = { id: crypto.randomUUID(), userId, content, tags: [] };
    return this.repo.create(bullet);
  }
}
```

### Pattern 2: State Machine for Application Pipeline

**What:** Job applications follow predictable stages (applied -> screened -> interview -> offer). State machine enforces valid transitions.

**When to use:** When entities have clear, finite states with valid transitions between them.

**Trade-offs:**
- Pro: Prevents invalid state transitions, clear audit trail
- Con: Inflexible if stages vary by company/ATS

**Example:**
```typescript
type ApplicationStage = 'saved' | 'applied' | 'screening' | 'interview' | 'offer' | 'rejected';

const validTransitions: Record<ApplicationStage, ApplicationStage[]> = {
  saved: ['applied', 'rejected'],
  applied: ['screening', 'rejected'],
  screening: ['interview', 'rejected'],
  interview: ['offer', 'rejected'],
  offer: ['rejected'],
  rejected: [],
};

function transition(current: ApplicationStage, next: ApplicationStage): boolean {
  return validTransitions[current].includes(next);
}
```

### Pattern 3: Optimistic UI Updates

**What:** Update UI immediately on user action, then sync with server. Roll back on failure.

**When to use:** For any interactive UI where latency matters (bullet editing, drag-drop ordering).

**Trade-offs:**
- Pro: Snappy UX, feels responsive
- Con: Complexity in error handling and conflict resolution

**Example:**
```typescript
async function updateBullet(bullet: Bullet) {
  const previousState = bulletCache.get(bullet.id);

  // Optimistic update
  bulletCache.set(bullet.id, bullet);
  ui.render();

  try {
    await api.put(`/bullets/${bullet.id}`, bullet);
  } catch (error) {
    // Rollback on failure
    bulletCache.set(bullet.id, previousState);
    ui.render();
    toast.error('Failed to save');
  }
}
```

## Data Flow

### Request Flow

```
[User Action: Create Bullet]
    ↓
[UI Component] → [API Request (POST /bullets)]
    ↓
[API Router] → [Bullet Routes]
    ↓
[Bullet Service: validate, transform]
    ↓
[Bullet Repository: insert into DB]
    ↓
[Database] → [Response] → [Service] → [Route] → [UI]
```

### State Management

```
[Server State - Database]
    ↓ (polling or websocket for real-time)
[API Layer - React Query / SWR]
    ↓
[React Context / Zustand Store]
    ↓
[UI Components] ←→ [User Actions] → [Mutations] → [API] → [Server]
```

### Key Data Flows

1. **Bullet Library Flow:**
   - User creates bullet → Service validates → Repository stores → Analytics tracks creation event → UI updates with new bullet

2. **Resume Generation Flow:**
   - User selects bullets → Resume Assembler applies template → PDF Generator creates file → User downloads

3. **JD Analysis Flow:**
   - User pastes JD → JD Parser extracts keywords → Matcher scores bullets against keywords → UI displays coverage score

4. **Application Tracking Flow:**
   - User adds job → Job Service stores → User updates stage → State machine validates → Analytics tracks outcome

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-1k users | Monolith is fine. Single DB, simple backend. Focus on getting product right. |
| 1k-100k users | Add read replicas for analytics queries. Consider caching frequently accessed bullets. Implement rate limiting. |
| 100k+ users | Split into microservices (auth, bullets, jobs, analytics). Consider CDN for PDF downloads. Shard database by user ID. |

### Scaling Priorities

1. **First bottleneck:** Database writes during bulk operations (importing many bullets, batch updates)
   - Fix: Add connection pooling, batch inserts, consider event sourcing for async processing

2. **Second bottleneck:** PDF generation blocking requests
   - Fix: Move to background job queue (Bull/Redis), return immediately with status endpoint

3. **Third bottleneck:** JD parsing performance with long descriptions
   - Fix: Cache parsed results per JD hash, async processing for heavy parsing

## Anti-Patterns

### Anti-Pattern 1: Storing Resumes as Single JSON Blobs

**What people do:** Store entire resume as one large JSON object with nested structure.

**Why it's wrong:** Hard to diff changes, impossible to reuse individual bullets across resumes, query performance degrades.

**Do this instead:** Normalize data - store bullets separately, store resume as list of bullet IDs with ordering metadata.

### Anti-Pattern 2: Tight Coupling JD Parser to UI

**What people do:** Put JD parsing logic directly in frontend or tightly coupled to application service.

**Why it's wrong:** Hard to test, difficult to improve parsing without affecting UI, limits reuse.

**Do this instead:** Separate JD parser into its own module with clear input/output contract. Could even be a separate microservice.

### Anti-Pattern 3: No Versioning on Bullets

**What people do:** Just store current bullet content, lose history when edited.

**Why it's wrong:** Can't recover from bad edits, no audit trail, analytics can't track improvement over time.

**Do this instead:** Store bullet versions. Keep current + history, or use temporal tables.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| PDF Generation | External library (Puppeteer, React-PDF) | Runs server-side. Consider async for large PDFs. |
| Email (transactional) | SendGrid, Resend, AWS SES | For password reset, notifications |
| Analytics | PostHog, Mixpanel, or custom | Event-based tracking for product analytics |
| File Storage | S3, Cloudflare R2 | For PDF exports, if stored |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Frontend ↔ Backend | REST or GraphQL | GraphQL useful if UI needs flexible data shapes |
| Job Service ↔ Analytics | Events/Pub-Sub | Decouple outcome tracking from job updates |
| Resume Service ↔ PDF Generator | Direct function call | Keep in same service for v1, extract if complex |

## Build Order Implications

Based on dependencies:

```
Phase 1: Foundation
├── Auth (required for any user data)
└── Shared utilities (DB, errors, validation)

Phase 2: Core Domain (can parallelize)
├── Bullet Library (base feature)
├── Job Tracker (base feature)
└── Resume Assembler (depends on bullets)

Phase 3: Value Add
├── JD Parser (depends on jobs)
└── Analytics (depends on all)

Phase 4: Polish
├── PDF Export optimization
└── Real-time updates (if needed)
```

### Key Dependencies

- **Resume Assembler requires:** Bullet Library (can't assemble without bullets)
- **JD Parser requires:** Job Tracker (needs jobs to attach analysis to)
- **Analytics requires:** Job Tracker (needs application outcomes)
- **PDF Export requires:** Resume Assembler (needs assembled resume to export)

---

*Architecture research for: Resume Builder + Job Tracker SaaS*
*Researched: 2026-02-22*
