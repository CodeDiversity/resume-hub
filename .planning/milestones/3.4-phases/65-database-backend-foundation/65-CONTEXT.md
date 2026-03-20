# Phase 65: Database & Backend Foundation - Context

**Gathered:** 2026-03-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Create database model and API endpoints for interview rounds. Each application can have multiple interview rounds with details (interviewer, type, date, notes, outcome). This is the backend foundation — frontend UI comes in later phases.

</domain>

<decisions>
## Implementation Decisions

### Interview Model
- Separate model with foreign key to Application (not embedded)
- Nested routes under `/applications/:id/interviews`

### Deletion Strategy
- **Soft delete** — marks record as deleted but keeps in DB
- Rationale: Preserves historical data for stats (Phase 68 tracks conversion rates)

### Round Number
- **Auto-assign** — calculate max(existing roundNumbers) + 1 on create
- New interview automatically gets next available round number

### Interview Types
- 6-type enum: PHONE, VIDEO, ONSITE, TECHNICAL, BEHAVIORAL, PANEL

### Outcome States
- PASSED, FAILED, WITHDRAWN — user sets after interview completes
- Date determines "scheduled" vs "pending" display:
  - Future date = scheduled
  - Past date, no outcome = pending
  - Outcome set = passed/failed/withdrawn

### Notes Field
- Optional, plain text (no rich text per requirements)

### Cascade Behavior
- When application deleted → interviews soft-deleted

</decisions>

<specifics>
## Specific Ideas

- "Passed = advanced to next round or got offer"
- "Failed = rejected/didn't move forward"
- "Withdrawn = pulled application"

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- Prisma already set up with schema.prisma in server/prisma/
- Application model exists with userId foreign key
- NestJS controllers follow pattern: controller → service → dto
- JWT auth guard already implemented

### Established Patterns
- Soft delete pattern: add `deletedAt` timestamp field, filter in queries
- Enum stored as string in Prisma
- DTOs use class-validator for validation

### Integration Points
- New InterviewController will nest under applications routes
- InterviewService uses PrismaService like other services
- Auth guard applies to all endpoints

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 65-database-backend-foundation*
*Context gathered: 2026-03-09*
