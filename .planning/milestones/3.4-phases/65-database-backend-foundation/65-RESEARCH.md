# Phase 65: Database & Backend Foundation - Research

**Researched:** 2026-03-09
**Domain:** NestJS Backend, Prisma ORM, PostgreSQL
**Confidence:** HIGH

## Summary

This phase creates the database model and API endpoints for interview rounds. The implementation follows established NestJS + Prisma patterns already present in the codebase. Key technical decisions: separate Interview model with foreign key to Application, soft delete via `deletedAt` timestamp, nested routes under `/applications/:id/interviews`, auto-assign round numbers using `max(existing) + 1`, and 6-type enum for interview types.

**Primary recommendation:** Create Interview model in Prisma schema, generate client, then implement nested controller/service/DTOs following existing Applications pattern.

---

<user_constraints>

## User Constraints (from CONTEXT.md)

### Locked Decisions
- Separate model with foreign key to Application (not embedded)
- Nested routes under `/applications/:id/interviews`
- **Soft delete** — marks record as deleted but keeps in DB
- **Auto-assign** round number — calculate max(existing roundNumbers) + 1 on create
- 6-type enum: PHONE, VIDEO, ONSITE, TECHNICAL, BEHAVIORAL, PANEL
- Outcome states: PASSED, FAILED, WITHDRAWN
- Notes: optional, plain text
- When application deleted → interviews soft-deleted

### Claude's Discretion
- None specified — all decisions locked

### Deferred Ideas (OUT OF SCOPE)
- Rich text for notes (per requirements - plain text only)
- Additional interview types beyond 6
- Hard delete option

</user_constraints>

---

<phase_requirements>

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| INTM-01 | Interview Type Enum: PHONE, VIDEO, ONSITE, TECHNICAL, BEHAVIORAL, PANEL | Prisma enum, class-validator @IsEnum |
| INTM-02 | Interview Outcome Enum: PASSED, FAILED, WITHDRAWN | Prisma enum, DTO validation |
| INTM-03 | Optional notes field (plain text) | Prisma String? field |
| INTM-04 | Interview date field | Prisma DateTime field |
| INTM-05 | Interviewer field | Prisma String field |
| INTM-06 | Round number ordering | Prisma Int field, orderBy in queries |
| INTM-07 | Foreign key to Application | Prisma relation field |
| INTM-08 | createdAt timestamp | Prisma @default(now()) |
| INTM-09 | updatedAt timestamp | Prisma @updatedAt |
| INTCRUD-01 | Create Interview Round | InterviewService.create() with auto-round |
| INTCRUD-02 | List Interview Rounds (date DESC) | InterviewService.findAll() with soft-delete filter |
| INTCRUD-03 | Update Interview Round | InterviewService.update() |
| INTCRUD-05 | Delete Interview Round (soft) | InterviewService.remove() with soft delete |

</phase_requirements>

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @nestjs/common | ^11.1.14 | HTTP controllers, services | Project uses NestJS |
| @prisma/client | ^6.19.2 | Database ORM | Already in project |
| prisma | ^6.19.2 | Schema migration | Already in project |
| class-validator | ^0.14.3 | DTO validation | Already in project |
| @nestjs/passport | ^11.0.5 | JWT authentication | Already configured |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| nestjs-zod | ^5.1.1 | Zod validation | Alternative to class-validator (resumes uses it) |
| @nestjs/testing | ^11.1.14 | Unit testing | Already in project |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| class-validator | nestjs-zod | Project already uses both; class-validator simpler for enums |

---

## Architecture Patterns

### Recommended Project Structure
```
server/src/
├── interviews/
│   ├── dto/
│   │   ├── create-interview.dto.ts
│   │   └── update-interview.dto.ts
│   ├── interviews.controller.ts
│   ├── interviews.service.ts
│   └── interviews.module.ts
```

### Pattern 1: Nested Routes
**What:** Interview routes nested under applications: `/applications/:applicationId/interviews`
**When to use:** When child resources belong to parent
**Example:**
```typescript
@Controller('applications/:applicationId/interviews')
@UseGuards(JwtAuthGuard)
export class InterviewsController {
  constructor(private readonly interviewsService: InterviewsService) {}

  @Post()
  create(
    @Param('applicationId') applicationId: string,
    @Request() req,
    @Body() createInterviewDto: CreateInterviewDto,
  ) {
    return this.interviewsService.create(req.user.id, applicationId, createInterviewDto);
  }
  // ... other routes
}
```

### Pattern 2: Soft Delete with deletedAt
**What:** Add `deletedAt: DateTime?` field, filter queries to exclude records where `deletedAt` is not null
**When to use:** When historical data must be preserved
**Prisma:**
```prisma
model Interview {
  // ...
  deletedAt DateTime?
}
```
**Service query filter:**
```typescript
where: { applicationId, deletedAt: null }
```

### Pattern 3: Auto-Assign Round Number
**What:** Query max roundNumber for application, increment by 1
**When to use:** When sequential numbering is required per parent
**Implementation:**
```typescript
const maxRound = await this.prisma.interview.findFirst({
  where: { applicationId },
  orderBy: { roundNumber: 'desc' },
});
const nextRound = (maxRound?.roundNumber ?? 0) + 1;
```

### Pattern 4: Cascade Soft Delete
**What:** When parent (Application) deleted, soft-delete children (Interviews)
**Implementation:** In ApplicationService.remove(), also update all related interviews:
```typescript
await this.prisma.interview.updateMany({
  where: { applicationId: id },
  data: { deletedAt: new Date() },
});
```

### Anti-Patterns to Avoid
- **Hard delete interview:** Never use `delete()` - use `update()` with `deletedAt`
- **Skip ownership verification:** Always verify application belongs to user before creating interview
- **Assume round number is provided:** Always auto-calculate, ignore any provided value

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Enum validation | Manual string checks | class-validator @IsEnum | Already in project, type-safe |
| Date parsing | Manual Date constructor | class-validator @IsDateString | Global ValidationPipe transforms automatically |
| Auth guard | Custom implementation | JwtAuthGuard | Already implemented |
| Prisma client | Manual instantiation | PrismaService | Already provided as singleton |

---

## Common Pitfalls

### Pitfall 1: Race Condition on Round Number
**What goes wrong:** Two concurrent requests get same round number
**Why it happens:** Non-atomic read-then-write
**How to avoid:** Use Prisma transaction:
```typescript
const result = await this.prisma.$transaction(async (tx) => {
  const maxRound = await tx.interview.findFirst({
    where: { applicationId },
    orderBy: { roundNumber: 'desc' },
  });
  return tx.interview.create({
    data: { ...dto, roundNumber: (maxRound?.roundNumber ?? 0) + 1 },
  });
});
```
**Warning signs:** Duplicate round numbers appearing

### Pitfall 2: Soft Delete Filter Missing
**What goes wrong:** Deleted interviews appear in queries
**Why it happens:** Forgetting to add `deletedAt: null` filter
**How to avoid:** Always include filter in find queries
**Warning signs:** Deleted records visible in API responses

### Pitfall 3: Ownership Not Verified
**What goes wrong:** User can access interviews for other users' applications
**Why it happens:** Not verifying application.userId matches req.user.id
**How to avoid:** Call application service to verify ownership before interview operations
**Warning signs:** 403/404 not returned for unauthorized access

### Pitfall 4: Cascade Delete Not Implemented
**What goes wrong:** Interviews remain after application deleted
**Why it happens:** Missing updateMany in ApplicationService.remove()
**How to avoid:** Add interview soft-delete in application removal
**Warning signs:** Orphaned interviews visible in database

---

## Code Examples

### Prisma Schema Addition
```prisma
// In server/prisma/schema.prisma - add before final enum

model Interview {
  id            String         @id @default(cuid())
  applicationId String
  application   Application    @relation(fields: [applicationId], references: [id], onDelete: Cascade)
  roundNumber   Int
  type          InterviewType
  interviewer   String
  date          DateTime
  notes         String?        @db.Text
  outcome       InterviewOutcome?
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt
  deletedAt     DateTime?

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
  PASSED
  FAILED
  WITHDRAWN
}
```

### Create DTO
```typescript
// server/src/interviews/dto/create-interview.dto.ts
import { IsString, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { InterviewType } from '@prisma/client';

export class CreateInterviewDto {
  @IsEnum(InterviewType)
  type: InterviewType;

  @IsString()
  interviewer: string;

  @IsDateString()
  date: string;

  @IsString()
  @IsOptional()
  notes?: string;
}
```

### Update DTO
```typescript
// server/src/interviews/dto/update-interview.dto.ts
import { IsString, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { InterviewType, InterviewOutcome } from '@prisma/client';

export class UpdateInterviewDto {
  @IsEnum(InterviewType)
  @IsOptional()
  type?: InterviewType;

  @IsString()
  @IsOptional()
  interviewer?: string;

  @IsDateString()
  @IsOptional()
  date?: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsEnum(InterviewOutcome)
  @IsOptional()
  outcome?: InterviewOutcome;
}
```

### InterviewService.create() with Auto-Round
```typescript
async create(userId: string, applicationId: string, dto: CreateInterviewDto) {
  // Verify application belongs to user
  const application = await this.prisma.application.findFirst({
    where: { id: applicationId, userId },
  });
  if (!application) {
    throw new BadRequestException('Application not found or does not belong to user');
  }

  // Get max round number in transaction
  const interview = await this.prisma.$transaction(async (tx) => {
    const maxRound = await tx.interview.findFirst({
      where: { applicationId, deletedAt: null },
      orderBy: { roundNumber: 'desc' },
    });
    const roundNumber = (maxRound?.roundNumber ?? 0) + 1;

    return tx.interview.create({
      data: {
        applicationId,
        roundNumber,
        type: dto.type,
        interviewer: dto.interviewer,
        date: new Date(dto.date),
        notes: dto.notes,
      },
    });
  });

  return interview;
}
```

### InterviewService.findAll() with Soft-Delete Filter
```typescript
async findAll(applicationId: string, userId: string) {
  // Verify application belongs to user
  const application = await this.prisma.application.findFirst({
    where: { id: applicationId, userId },
  });
  if (!application) {
    throw new NotFoundException('Application not found');
  }

  return this.prisma.interview.findMany({
    where: { applicationId, deletedAt: null },
    orderBy: { date: 'desc' },
  });
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Hard delete | Soft delete (deletedAt) | Project decision | Preserves historical data |
| Provided roundNumber | Auto-calculate max+1 | Project decision | Ensures sequential, no gaps |
| Direct foreign key access | Verify ownership first | Security best practice | Prevents unauthorized access |

**Deprecated/outdated:**
- None relevant to this phase

---

## Open Questions

1. **Should interviews be included in Application.findOne() response?**
   - What we know: Current implementation includes `job`, not `interviews`
   - What's unclear: Whether GET /applications/:id should include interviews array
   - Recommendation: Keep separate endpoint for now; include in Phase 66 if needed

2. **What happens if application has no interviews and we query max round?**
   - What we know: `findFirst` returns null, maxRound?.roundNumber is undefined
   - What's unclear: None - handled by `?? 0` fallback
   - Recommendation: Already covered in code pattern

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Jest 30.x |
| Config file | jest.config.js (root) |
| Quick run command | `npm run test -- --testPathPattern="interviews" --passWithNoTests` |
| Full suite command | `npm run test -- --testPathPattern="interviews"` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| INTM-01 | 6-type enum works | Unit | `npm run test -- --testPathPattern="interviews.service.spec"` | Need to create |
| INTM-02 | Outcome enum works | Unit | `npm run test -- --testPathPattern="interviews.service.spec"` | Need to create |
| INTCRUD-01 | Create interview with auto-round | Unit | `npm run test -- --testPathPattern="interviews.service.spec"` | Need to create |
| INTCRUD-02 | List interviews ordered by date DESC | Unit | `npm run test -- --testPathPattern="interviews.service.spec"` | Need to create |
| INTCRUD-03 | Update interview fields | Unit | `npm run test -- --testPathPattern="interviews.service.spec"` | Need to create |
| INTCRUD-05 | Soft delete interview | Unit | `npm run test -- --testPathPattern="interviews.service.spec"` | Need to create |

### Sampling Rate
- **Per task commit:** Unit tests for specific method
- **Per wave merge:** Full interviews test suite
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `server/src/interviews/__tests__/interviews.service.spec.ts` — covers all CRUD operations
- [ ] `server/src/interviews/__tests__/interviews.controller.spec.ts` — covers HTTP layer
- [ ] Framework install: Not needed — Jest already in package.json

---

## Sources

### Primary (HIGH confidence)
- Prisma 6.x documentation — schema.prisma patterns, enum handling, relations
- NestJS 11.x documentation — controller patterns, guards, DTOs
- Existing codebase: `/server/src/applications/` — patterns for CRUD, ownership verification

### Secondary (MEDIUM confidence)
- Context7: @prisma/client — enum types in generated client

### Tertiary (LOW confidence)
- None required

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Already in project, verified via package.json
- Architecture: HIGH - Follows existing Applications pattern exactly
- Pitfalls: HIGH - Based on common Prisma/NestJS issues, verified against project patterns

**Research date:** 2026-03-09
**Valid until:** 2026-04-09 (30 days for stable stack)
