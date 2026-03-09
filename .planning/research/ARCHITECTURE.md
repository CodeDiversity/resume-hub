# Architecture Research: Interview Tracking Integration

**Domain:** Job Application Interview Tracking (nested under Applications)
**Researched:** 2026-03-09
**Confidence:** HIGH

## Current Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Frontend (React)                            │
├─────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌──────────────────┐                      │
│  │ ApplicationsPage │  │ ApplicationDetail │ (modal or page)   │
│  │  (Kanban/List)   │  │  - Job info       │                    │
│  └────────┬─────────┘  │  - InterviewList │  ← NEW             │
│           │             └────────┬─────────┘                    │
│  ┌────────▼─────────────────────▼─────────┐                      │
│  │         applicationsApi (RTK Query)     │                      │
│  └────────────────┬───────────────────────┘                      │
└──────────────────┼────────────────────────────────────────────────┘
                   │
┌──────────────────▼────────────────────────────────────────────────┐
│                    Backend (NestJS)                                │
├─────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌──────────────────┐                      │
│  │ ApplicationsCtrl │  │  InterviewsCtrl   │  ← NEW              │
│  └────────┬─────────┘  └────────┬─────────┘                      │
│           │                     │                                 │
│  ┌────────▼─────────┐  ┌────────▼─────────┐                      │
│  │ ApplicationsSvc  │  │  InterviewsSvc   │  ← NEW              │
│  └────────┬─────────┘  └────────┬─────────┘                      │
│           │                     │                                 │
├───────────┼─────────────────────┼─────────────────────────────────┤
│           │         Prisma       │                                 │
│  ┌────────▼─────────┐  ┌────────▼─────────┐                      │
│  │  Application    │  │    Interview     │  ← NEW MODEL        │
│  │  (existing)     │──│    (new entity)  │                     │
│  └─────────────────┘  └──────────────────┘                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Current Application Model (Existing)

From `schema.prisma`:
- `Application` entity with one-to-one relationship to `Job`
- 5-stage pipeline: APPLIED, INTERVIEW, OFFER, REJECTED, GHOSTED
- REST API with JWT auth via NestJS controllers
- RTK Query for client-side data fetching

---

## Recommended Architecture for Interview Tracking

### Data Model: Interview Entity (NEW)

Add to `schema.prisma`:

```prisma
model Interview {
  id              String         @id @default(cuid())
  applicationId   String
  application     Application    @relation(fields: [applicationId], references: [id], onDelete: Cascade)
  roundNumber     Int            // 1, 2, 3... for ordering
  interviewType   InterviewType
  interviewerName String?
  interviewerEmail String?
  scheduledAt     DateTime?
  durationMinutes Int?
  notes           String?        @db.Text
  outcome         InterviewOutcome?
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt

  @@index([applicationId])
}

enum InterviewType {
  PHONE
  VIDEO
  ONSITE
  TECHNICAL
  BEHAVIORAL
  PANEL
}

enum InterviewOutcome {
  PENDING
  PASSED
  FAILED
  NO_SHOW
}
```

**Relationship:** One Application has Many Interviews (one-to-many)

### Component Responsibilities

| Component | Responsibility | Implementation |
|-----------|----------------|----------------|
| `Interview` model | Stores interview round data | New Prisma model |
| `InterviewsService` | CRUD + business logic | New NestJS service |
| `InterviewsController` | REST endpoints | New NestJS controller |
| `interviewsApi` | RTK Query definitions | New Redux API slice |
| `InterviewList` | Display interviews per application | New React component |
| `InterviewForm` | Add/edit interview | New React component |

---

## Recommended Project Structure

### Backend (NestJS)

```
server/src/
├── applications/           # EXISTING - no changes needed
│   ├── applications.controller.ts
│   ├── applications.service.ts
│   └── dto/
├── interviews/             # NEW FOLDER
│   ├── interviews.module.ts
│   ├── interviews.controller.ts
│   ├── interviews.service.ts
│   ├── dto/
│   │   ├── create-interview.dto.ts
│   │   └── update-interview.dto.ts
│   └── __tests__/
│       └── interviews.service.spec.ts
└── prisma/
    └── schema.prisma       # MODIFIED - add Interview model
```

### Frontend (React)

```
client/src/
├── features/
│   ├── applications/       # EXISTING
│   │   ├── components/
│   │   │   ├── ApplicationKanban.tsx    # MODIFIED - add interview indicator
│   │   │   ├── ApplicationList.tsx      # MODIFIED - add interview count
│   │   │   └── ApplicationDetail.tsx   # NEW - modal/page for details
│   │   └── ...
│   └── interviews/        # NEW FOLDER
│       ├── interviewsApi.ts     # RTK Query definitions
│       ├── interviewsSlice.ts  # Local state if needed
│       └── components/
│           ├── InterviewList.tsx      # Display all rounds
│           ├── InterviewCard.tsx      # Single interview display
│           ├── InterviewForm.tsx      # Add/edit form
│           └── InterviewOutcomeBadge.tsx
├── services/
│   └── interviews.ts      # NEW - TypeScript types (shared DTOs)
└── ...
```

---

## Architectural Patterns

### Pattern 1: Nested Resource Routing

**What:** Interviews are nested under Applications in the API hierarchy.

**When to use:** When a resource fundamentally belongs to another (one-to-many).

**Routes:**
```
GET    /applications/:applicationId/interviews      # List all interviews for an app
POST   /applications/:applicationId/interviews      # Create new interview for app
GET    /applications/:applicationId/interviews/:id  # Get specific interview
PATCH  /applications/:applicationId/interviews/:id  # Update interview
DELETE /applications/:applicationId/interviews/:id  # Delete interview
```

**Trade-offs:**
- PRO: Clear resource hierarchy, RESTful semantics
- PRO: Easy to enforce application ownership (validate application belongs to user)
- CON: Slightly more complex routing

### Pattern 2: Cascade Delete

**What:** Deleting an Application deletes all associated Interviews.

**Implementation:** Prisma `@relation(fields: [applicationId], references: [id], onDelete: Cascade)`

**Trade-offs:**
- PRO: No orphaned interview records
- PRO: Simple cleanup
- CON: Accidental application deletion loses interview history (acceptable for MVP)

### Pattern 3: Optimistic UI Updates with RTK Query

**What:** Use RTK Query's caching with optimistic updates for smooth UX.

**Implementation:**
```typescript
// In interviewsApi.ts
updateInterview: builder.mutation({
  query: ({ applicationId, id, data }) => ({
    url: `/applications/${applicationId}/interviews/${id}`,
    method: 'PATCH',
    body: data,
  }),
  invalidatesTags: (_, __, { applicationId }) => [
    { type: 'Interview', id: 'LIST' },
    { type: 'Application', id: applicationId },
  ],
}),
```

---

## Data Flow

### Creating an Interview

```
[User fills InterviewForm]
    ↓
[InterviewForm onSubmit]
    ↓
[interviewsApi.createInterview mutation]
    ↓
[HTTP POST /applications/:id/interviews]
    ↓
[InterviewsController.create()]
    ↓
[InterviewsService.create() - validates app ownership]
    ↓
[Prisma Interview.create()]
    ↓
[Returns interview with application]
    ↓
[RTK Query cache invalidation]
    ↓
[ApplicationKanban refreshes if showing interview count]
```

### Fetching Interviews (with Application)

```
[User clicks application to view details]
    ↓
[ApplicationDetail loads interviews]
    ↓
[interviewsApi.getInterviewsByApplication query]
    ↓
[GET /applications/:id/interviews]
    ↓
[InterviewsService.findByApplication()]
    ↓
[Prisma Interview.findMany({ where: { applicationId } })]
    ↓
[InterviewList component renders]
```

---

## Key Data Flows

1. **Application → Interviews:** When viewing an application, fetch its interviews. The Application query can optionally include interviews for efficiency.

2. **Stage Auto-Update:** When an interview outcome is set to PASSED, consider auto-updating Application stage to INTERVIEW (if not already). This mirrors existing logic in ApplicationsService.

3. **Round Numbering:** New interviews automatically get `roundNumber = max existing + 1`. Handle in service layer.

---

## Integration Points

### Existing Application Service

The InterviewsService should validate application ownership:

```typescript
// In InterviewsService
async findByApplication(applicationId: string, userId: string) {
  // Verify application exists and belongs to user
  const application = await this.prisma.application.findFirst({
    where: { id: applicationId, userId },
  });

  if (!application) {
    throw new NotFoundException('Application not found');
  }

  return this.prisma.interview.findMany({
    where: { applicationId },
    orderBy: { roundNumber: 'asc' },
  });
}
```

### Application Detail View

The ApplicationDetail component (existing or new) should:
1. Display application info (existing)
2. Include InterviewList component (new)
3. Show add interview button when stage is INTERVIEW or OFFER

---

## Suggested Build Order

Based on dependencies:

1. **Prisma Schema** — Add Interview model, run migration
2. **InterviewsService** — Core CRUD with ownership validation
3. **InterviewsController** — REST endpoints (nested routes)
4. **interviewsApi (RTK)** — Add endpoints to frontend
5. **InterviewForm Component** — Add/edit form UI
6. **InterviewList Component** — Display interviews
7. **Application Detail Integration** — Connect to existing app views
8. **Application Stage Logic** — Auto-update stage on interview outcome

---

## Anti-Patterns

### Anti-Pattern 1: Storing Interviews as JSON on Application

**What people do:** Add `interviews Json` column to Application model instead of separate table.

**Why it's wrong:**
- Can't efficiently query "all interviews with outcome=PASSED"
- No cascade delete, must manually manage cleanup
- Loses relational integrity benefits
- Harder to extend with additional interview fields

**Do this instead:** Use separate Interview model with foreign key (recommended).

### Anti-Pattern 2: Not Validating Application Ownership

**What people do:** Accept applicationId from request without verifying user ownership.

**Why it's wrong:** Users could access interviews for applications they don't own.

**Do this instead:** Always verify application belongs to authenticated user in service layer.

### Anti-Pattern 3: Hardcoding Interview Round Numbers

**What people do:** Let users manually enter round number.

**Why it's wrong:** Duplicates, gaps, confusion.

**Do this instead:** Auto-assign `roundNumber = max + 1`, allow reordering only if needed.

---

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-1k users | Single NestJS instance fine. Prisma default queries adequate. |
| 1k-100k users | Add database index on `Interview(applicationId, roundNumber)`. Consider caching interview counts on Application. |
| 100k+ users | Shard by userId. Consider read replicas for listing interviews. |

### First Bottleneck: N+1 Queries

**Problem:** Fetching applications with interview counts causes N+1.

**Solution:** Use Prisma's `include` or compute counts in a single query:
```typescript
// Bad - N+1
applications.forEach(app => fetchInterviews(app.id))

// Good - single query
prisma.application.findMany({
  include: {
    interviews: { select: { id: true } }  // Just count
  }
})
```

---

## Sources

- Prisma Documentation: Relation Mode & cascading deletes
- NestJS Documentation: Module pattern & controllers
- Redux Toolkit Query: Cache invalidation patterns
- RESTful API Design: Nested resource routing conventions

---

*Architecture research for: Interview Tracking v3.4*
*Researched: 2026-03-09*
