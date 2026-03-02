# Phase 13: Database Foundation - Research

**Researched:** 2026-02-27
**Domain:** NestJS + Prisma + PostgreSQL Backend API Development
**Confidence:** HIGH

## Summary

Phase 13 establishes the data layer for work history entries and bullet associations. This requires adding a new `WorkHistory` model to the existing Prisma schema (separate from the `Job` model used for job applications), implementing CRUD APIs following existing NestJS patterns, and creating a many-to-many relationship between bullets and work history entries. The key challenge is date overlap validation, which can be implemented either via database constraints or application logic.

**Primary recommendation:** Use Prisma implicit many-to-many for bullet associations (cleaner, less boilerplate), implement date overlap validation in application layer for better error messaging, follow existing controller/service/module patterns exactly as established in the codebase.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **New WorkHistory model** — Separate from existing Job model (which tracks job applications)
- **Full schema** — Include company, title, startDate, endDate (nullable for current position), location, description
- **Default ordering** — Newest first (descending by startDate)
- **User relation** — Per-user entries (each work history belongs to a User)
- **Reuse allowed** — Same bullet can be linked to multiple work history entries (e.g., skills used across multiple jobs)
- **Unlink on delete** — When a work history entry is deleted, bullets are preserved and unlinked (not deleted)
- **Overlap rejection** — System rejects overlapping work history dates with error message (per success criteria)

### Claude's Discretion

- **Association approach** — Let engineer decide: foreign key on Bullet vs junction table
- **API structure** — Let engineer decide: nested endpoints vs filter parameters
- **Implementation approach** — Let engineer decide: database constraint vs application logic for date overlap

### Deferred Ideas (OUT OF SCOPE)

- Frontend UI for work history (Phase 14)
- Import functionality (Phase 15)
- Projects, Skills, Education, Training sections (future phases)

</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| WORK-01 | User can create work history entry with company name, job title, start date, end date (or "Present"), location | NestJS DTO + Service + Controller pattern established; Prisma model creation |
| WORK-02 | User can edit existing work history entries | Update DTO pattern from existing Jobs module |
| WORK-03 | User can delete work history entries | Delete pattern with unlink handling for associated bullets |
| WORK-04 | User can view list of all work history entries | FindAll with ordering (descending by startDate) |
| WORK-05 | System validates that work history dates don't overlap (error if overlap detected) | Application-level validation recommended for better error messages |
| JBA-01 | User can link a bullet to a specific work history entry | Prisma implicit many-to-many relation pattern |
| JBA-02 | User can view bullets filtered by work history entry | Include/where clause in Prisma query |
| JBA-03 | User can unlink a bullet from a work history entry | Update relation to remove connection |
| JBA-04 | When editing a bullet, user can select which work history to associate it with | Update DTO includes workHistoryIds array |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| NestJS | ^11.1.14 | Backend framework | Official pattern in project |
| Prisma | ^6.19.2 | ORM + database | Already in use (schema.prisma) |
| PostgreSQL | (from env) | Database | Already configured in schema.prisma |
| class-validator | ^0.14.3 | DTO validation | Already in use (CreateJobDto) |
| @nestjs/jwt | ^11.0.2 | JWT auth | Already in use |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @nestjs/passport | ^11.0.5 | Auth integration | Already installed |
| passport-jwt | ^4.0.1 | JWT strategy | Already installed |
| bcryptjs | ^2.4.3 | Password hashing | Auth module |

**Installation:**
No new packages needed — all required libraries already in project.

## Architecture Patterns

### Recommended Project Structure

```
server/src/
├── work-history/           # NEW MODULE
│   ├── dto/
│   │   ├── create-work-history.dto.ts
│   │   └── update-work-history.dto.ts
│   ├── work-history.controller.ts
│   ├── work-history.module.ts
│   ├── work-history.service.ts
│   └── __tests__/
│       └── work-history.service.spec.ts
└── [existing modules...]
```

### Pattern 1: WorkHistory Model (Prisma)

**What:** Prisma schema model for work history entries

**When to use:** For resume employment history (separate from job applications)

**Example:**
```prisma
// Add to schema.prisma
model WorkHistory {
  id          String   @id @default(cuid())
  company     String
  title       String
  startDate   DateTime
  endDate     DateTime?  // Nullable for "Present"
  location    String?
  description String?   @db.Text
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  bullets     Bullet[]  // Implicit many-to-many
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([userId])
}

// Update User model to include workHistories
model User {
  // ... existing fields
  workHistories WorkHistory[]
}
```

### Pattern 2: Many-to-Many Bullet Association (Implicit)

**What:** Prisma implicit many-to-many relation

**When to use:** When bullets can be associated with multiple work history entries

**Example:**
```prisma
// In WorkHistory model (shown above)
// bullets Bullet[] - creates implicit many-to-many

// Prisma automatically creates:
// - WorkHistoryToBullet relation table
// - connect, disconnect, set, create methods
```

**Note:** Implicit is preferred over explicit because:
- Less boilerplate (no manual relation table definition)
- Automatic relation management
- Works well for simple many-to-many without extra fields

### Pattern 3: Date Overlap Validation (Application Layer)

**What:** Check for overlapping dates in application code

**When to use:** When you need user-friendly error messages

**Example (in service):**
```typescript
async create(userId: string, dto: CreateWorkHistoryDto) {
  // Check for overlapping dates
  const hasOverlap = await this.checkDateOverlap(userId, dto.startDate, dto.endDate, null);
  if (hasOverlap) {
    throw new BadRequestException('Work history dates cannot overlap with existing entries');
  }

  return this.prisma.workHistory.create({
    data: {
      ...dto,
      startDate: new Date(dto.startDate),
      endDate: dto.endDate ? new Date(dto.endDate) : null,
      userId,
    },
  });
}

private async checkDateOverlap(
  userId: string,
  newStart: Date,
  newEnd: Date | null,
  excludeId: string | null,
): Promise<boolean> {
  const existing = await this.prisma.workHistory.findMany({
    where: {
      userId,
      ...(excludeId && { id: { not: excludeId } }),
    },
  });

  return existing.some((wh) => {
    const existingStart = new Date(wh.startDate);
    const existingEnd = wh.endDate ? new Date(wh.endDate) : null;

    // Handle null endDate (current position)
    if (!newEnd && !existingEnd) {
      return true; // Both current positions overlap
    }
    if (!newEnd) {
      return existingStart <= newStart; // new is current, existing has end
    }
    if (!existingEnd) {
      return existingStart <= newEnd; // existing is current, new has end
    }

    // Both have end dates - check overlap
    return newStart <= existingEnd && newEnd >= existingStart;
  });
}
```

### Pattern 4: CRUD Controller Pattern

**What:** Standard NestJS controller for CRUD operations

**When to use:** For all work history endpoints

**Example:**
```typescript
@Controller('work-history')
@UseGuards(JwtAuthGuard)
export class WorkHistoryController {
  constructor(private readonly workHistoryService: WorkHistoryService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Request() req: any, @Body() dto: CreateWorkHistoryDto) {
    return this.workHistoryService.create(req.user.id, dto);
  }

  @Get()
  async findAll(@Request() req: any) {
    return this.workHistoryService.findAll(req.user.id);
  }

  @Get(':id')
  async findOne(@Request() req: any, @Param('id') id: string) {
    return this.workHistoryService.findOne(id, req.user.id);
  }

  @Patch(':id')
  async update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateWorkHistoryDto) {
    return this.workHistoryService.update(id, req.user.id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Request() req: any, @Param('id') id: string) {
    return this.workHistoryService.remove(id, req.user.id);
  }
}
```

### Pattern 5: Bullet-to-WorkHistory Linking

**What:** API endpoints for managing bullet associations

**When to use:** For JBA-01, JBA-03, JBA-04 requirements

**Example (linking bullets):**
```typescript
// In work-history.service.ts
async linkBullet(workHistoryId: string, bulletId: string, userId: string) {
  // Verify ownership
  await this.verifyOwnership(workHistoryId, userId);
  await this.verifyBulletOwnership(bulletId, userId);

  return this.prisma.workHistory.update({
    where: { id: workHistoryId },
    data: {
      bullets: {
        connect: { id: bulletId },
      },
    },
    include: { bullets: true },
  });
}

async unlinkBullet(workHistoryId: string, bulletId: string, userId: string) {
  await this.verifyOwnership(workHistoryId, userId);

  return this.prisma.workHistory.update({
    where: { id: workHistoryId },
    data: {
      bullets: {
        disconnect: { id: bulletId },
      },
    },
    include: { bullets: true },
  });
}

async getBulletsByWorkHistory(workHistoryId: string, userId: string) {
  const workHistory = await this.prisma.workHistory.findFirst({
    where: { id: workHistoryId, userId },
    include: { bullets: { include: { tags: true } } },
  });
  return workHistory?.bullets || [];
}
```

### Pattern 6: Update with Relation Changes

**What:** Handling bullet associations during work history update

**When to use:** For JBA-04 requirement

**Example:**
```typescript
async update(id: string, userId: string, dto: UpdateWorkHistoryDto) {
  const { bulletIds, ...workHistoryData } = dto;

  // Verify ownership
  await this.verifyOwnership(id, userId);

  // Check date overlap if dates are being updated
  if (workHistoryData.startDate || workHistoryData.endDate) {
    const existing = await this.prisma.workHistory.findUnique({ where: { id } });
    const hasOverlap = await this.checkDateOverlap(
      userId,
      workHistoryData.startDate || existing.startDate,
      workHistoryData.endDate ?? existing.endDate,
      id,
    );
    if (hasOverlap) {
      throw new BadRequestException('Work history dates cannot overlap');
    }
  }

  return this.prisma.workHistory.update({
    where: { id },
    data: {
      ...workHistoryData,
      startDate: workHistoryData.startDate ? new Date(workHistoryData.startDate) : undefined,
      endDate: workHistoryData.endDate !== undefined
        ? (workHistoryData.endDate ? new Date(workHistoryData.endDate) : null)
        : undefined,
      ...(bulletIds && {
        bullets: {
          set: bulletIds.map((id) => ({ id })),
        },
      }),
    },
    include: { bullets: true },
  });
}
```

### Anti-Patterns to Avoid

- **Don't use explicit junction table:** Implicit many-to-many is cleaner for simple bullet associations
- **Don't delete bullets when work history is deleted:** Per CONTEXT.md, bullets should be preserved and unlinked
- **Don't skip ownership verification:** Always verify user owns the work history before operations
- **Don't allow null startDate:** Required field for date overlap validation to work

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Date parsing | Manual string parsing | `new Date()` or class-validator `@IsDateString()` | Type safety, validation |
| Many-to-many | Custom junction table | Prisma implicit relation | Less code, automatic management |
| UUID generation | Custom IDs | `cuid()` from Prisma | Consistent with existing models |
| Auth | Custom JWT handling | `@nestjs/jwt` + existing guards | Already integrated |

**Key insight:** The project already has established patterns for all needed functionality. The WorkHistory module should mirror the Jobs module structure.

## Common Pitfalls

### Pitfall 1: Date Format Mismatch
**What goes wrong:** Frontend sends "2023-01-01" but backend expects ISO string
**Why it happens:** JSON serialization of Date objects
**How to avoid:** Use `@IsDateString()` in DTOs, convert with `new Date()` in service
**Warning signs:** 400 errors with validation messages about date format

### Pitfall 2: Ownership Verification Missing
**What goes wrong:** User can access other users' work history entries
**Why it happens:** Forgetting to check userId in queries
**How to avoid:** Always include userId in where clauses (pattern from JobsService)
**Warning signs:** Security vulnerability - must test thoroughly

### Pitfall 3: Bullet Association Cleanup
**What goes wrong:** Deleting work history also deletes associated bullets
**Why it happens:** Wrong relation cascade settings
**How to avoid:** Use `onDelete: Cascade` only on user relation, not bullet relation
**Warning signs:** Bullets disappear when work history is deleted

### Pitfall 4: Date Overlap Edge Cases
**What goes wrong:** Adjacent dates (end of one = start of next) considered overlapping
**Why it happens:** Using `<=` instead of `<` in overlap check
**How to avoid:** Use strict inequality for end/start comparison when adjacent dates should be allowed
**Warning signs:** Users can't add consecutive jobs

## Code Examples

### DTO: CreateWorkHistoryDto
```typescript
import { IsString, IsOptional, IsDateString, MaxLength } from 'class-validator';

export class CreateWorkHistoryDto {
  @IsString()
  @MaxLength(255)
  company: string;

  @IsString()
  @MaxLength(255)
  title: string;

  @IsDateString()
  startDate: string;

  @IsOptional()
  @IsDateString()
  endDate?: string; // Null for "Present"

  @IsOptional()
  @IsString()
  @MaxLength(255)
  location?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;
}
```

### DTO: UpdateWorkHistoryDto
```typescript
import { IsString, IsOptional, IsDateString, IsArray, IsUUID, MaxLength } from 'class-validator';

export class UpdateWorkHistoryDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  company?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string | null; // null for "Present"

  @IsOptional()
  @IsString()
  @MaxLength(255)
  location?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  bulletIds?: string[]; // For JBA-04
}
```

### Module Registration
```typescript
// In app.module.ts, add:
import { WorkHistoryModule } from './work-history/work-history.module';

@Module({
  imports: [
    // ... existing modules
    WorkHistoryModule,
  ],
})
export class AppModule {}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Explicit junction tables | Implicit many-to-many | Prisma 2.6+ | 50% less boilerplate |
| Custom auth | @nestjs/jwt | Pre-existing | Standard pattern |
| Raw SQL | Prisma ORM | Pre-existing | Type-safe queries |
| Manual validation | class-validator | Pre-existing | DTO-level validation |

**Deprecated/outdated:**
- None relevant to this phase

## Open Questions

1. **Should "Present" be a string null or in the database?**
   - What we know: CONTEXT.md says, endDate is nullable JSON can represent null
   - What's unclear: Frontend representation of "Present"
   - Recommendation: Store as null in DB, frontend displays "Present" for null values

2. **Should bullet associations use filter parameters or nested endpoints?**
   - What we know: CONTEXT.md says "let engineer decide"
   - What's unclear: Either approach works; filter params are simpler
   - Recommendation: Use filter params (`?workHistoryId=xxx`) to match bullets controller pattern

## Sources

### Primary (HIGH confidence)
- Existing project code: `/server/src/jobs/` - CRUD patterns
- Existing project code: `/server/src/bullets/` - Many-to-one relations with tags
- Existing Prisma schema: `/server/prisma/schema.prisma` - Model patterns

### Secondary (MEDIUM confidence)
- NestJS documentation patterns for controllers/services/modules
- Prisma documentation for implicit many-to-many relations

### Tertiary (LOW confidence)
- None required - project has established patterns for all needed functionality

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries already in project, versions from package.json
- Architecture: HIGH - Follows exact patterns from existing modules
- Pitfalls: HIGH - Based on existing codebase issues and known Prisma patterns

**Research date:** 2026-02-27
**Valid until:** 2026-03-27 (30 days - stable stack)
