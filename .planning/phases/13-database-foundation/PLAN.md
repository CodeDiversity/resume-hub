---
phase: 13
plan: 13-01
type: implementation
must_haves:
  truths:
    - Prisma schema has WorkHistory model with all required fields
    - CRUD APIs functional for work history management
    - Date overlap validation rejects overlapping entries with clear error message
    - Bullet associations work (link, unlink, filter by work history)
    - All operations verify user ownership for security
  artifacts:
    - WorkHistory model added to server/prisma/schema.prisma
    - WorkHistory module with DTOs, service, controller in server/src/work-history/
    - Migration created and applied to database
    - Prisma client regenerated with new model
  key_links:
    - WorkHistory model uses userId relation to User model
    - Bullets use implicit many-to-many relation to WorkHistory
    - Date overlap checked on create and update operations
    - Adjacent dates (end of one = start of next) do NOT overlap
    - On work history delete, bullets are preserved and unlinked
---

---
wave: 1
depends_on: []
files_modified:
  - server/prisma/schema.prisma
  - server/src/app.module.ts
  - server/src/work-history/dto/create-work-history.dto.ts
  - server/src/work-history/dto/update-work-history.dto.ts
  - server/src/work-history/work-history.module.ts
  - server/src/work-history/work-history.service.ts
  - server/src/work-history/work-history.controller.ts
autonomous: true
---

# Phase 13: Database Foundation - Plan

## Phase Goal

Establish Prisma data models and backend CRUD APIs for work history entries and bullet associations.

## Requirements Coverage

| Requirement | Description | Task |
|-------------|-------------|------|
| WORK-01 | User can create work history entry | Task 3 |
| WORK-02 | User can edit existing work history entries | Task 3 |
| WORK-03 | User can delete work history entries | Task 3 |
| WORK-04 | User can view list of all work history entries | Task 3 |
| WORK-05 | System validates that work history dates don't overlap | Task 3 |
| JBA-01 | User can link a bullet to a specific work history entry | Task 3 |
| JBA-02 | User can view bullets filtered by work history entry | Task 3 |
| JBA-03 | User can unlink a bullet from a work history entry | Task 3 |
| JBA-04 | When editing a bullet, user can select which work history to associate it with | Task 3 |

## User Decisions (Locked)

- **New WorkHistory model** - Separate from existing Job model
- **Full schema** - Include company, title, startDate, endDate (nullable), location, description
- **Default ordering** - Newest first (descending by startDate)
- **User relation** - Per-user entries
- **Reuse allowed** - Same bullet can be linked to multiple work history entries
- **Unlink on delete** - When work history is deleted, bullets are preserved and unlinked (not deleted)
- **Association approach** - Let engineer decide (foreign key on Bullet vs junction table)
- **API structure** - Let engineer decide (nested endpoints vs filter parameters)
- **Date overlap implementation** - Let engineer decide (database constraint vs application logic)

## Must-Haves (Goal-Backward)

1. **Prisma schema has WorkHistory model** - Without this, no data can be stored
2. **CRUD APIs functional** - Without this, no work history management possible
3. **Date overlap validation works** - Per WORK-05, overlapping dates must be rejected with error message
4. **Bullet associations work** - JBA-01 through JBA-04 require linking/unlinking bullets
5. **Ownership verified** - All operations must verify user owns the work history entry

## Tasks

### Task 1: Add WorkHistory Model to Prisma Schema

**Purpose:** Create the database model for work history entries

**Actions:**
1. Add `WorkHistory` model to `server/prisma/schema.prisma`:
   - id (String, cuid)
   - company (String)
   - title (String)
   - startDate (DateTime)
   - endDate (DateTime, nullable for "Present")
   - location (String, optional)
   - description (String, optional, db.Text)
   - userId (String, relation to User)
   - bullets (Bullet[] - implicit many-to-many)
   - createdAt, updatedAt timestamps
   - Index on userId
2. Update `User` model to add `workHistories WorkHistory[]` relation
3. Run `npx prisma migrate dev` to create migration
4. Run `npx prisma generate` to update client

**Verification:**
- Migration created successfully
- Prisma client generated without errors
- Schema includes all required fields per CONTEXT.md

---

### Task 2: Create WorkHistory Module Structure

**Purpose:** Set up the NestJS module, DTOs, and basic module registration

**Actions:**
1. Create `server/src/work-history/dto/create-work-history.dto.ts`:
   - company (string, required)
   - title (string, required)
   - startDate (IsDateString, required)
   - endDate (IsDateString, optional - null for "Present")
   - location (string, optional)
   - description (string, optional)
2. Create `server/src/work-history/dto/update-work-history.dto.ts`:
   - All fields optional
   - Add bulletIds (string[] optional) for JBA-04
   - Handle null endDate for "Present"
3. Create `server/src/work-history/work-history.module.ts`:
   - Import PrismaModule
   - Declare WorkHistoryService as provider
   - Export WorkHistoryService
4. Add WorkHistoryModule to `server/src/app.module.ts` imports

**Verification:**
- Module compiles without errors
- DTOs have proper validation decorators
- AppModule includes WorkHistoryModule

---

### Task 3: Implement WorkHistory CRUD and Bullet Associations

**Purpose:** Implement all CRUD operations, date validation, and bullet linking

**Actions:**

1. **Create work-history.service.ts** with methods:
   - `create(userId, dto)` - Create entry with date overlap check
   - `findAll(userId)` - Get all entries ordered by startDate DESC
   - `findOne(id, userId)` - Get single entry with ownership check
   - `update(id, userId, dto)` - Update entry with date overlap check
   - `remove(id, userId)` - Delete entry (bullets auto-unlink via Prisma)
   - `linkBullet(workHistoryId, bulletId, userId)` - JBA-01
   - `unlinkBullet(workHistoryId, bulletId, userId)` - JBA-03
   - `getBulletsByWorkHistory(workHistoryId, userId)` - JBA-02
   - `checkDateOverlap()` - Private helper for WORK-05

2. **Create work-history.controller.ts** with endpoints:
   - `POST /work-history` - Create (WORK-01)
   - `GET /work-history` - List all (WORK-04)
   - `GET /work-history/:id` - Get one (WORK-04)
   - `PATCH /work-history/:id` - Update (WORK-02)
   - `DELETE /work-history/:id` - Delete (WORK-03)
   - `POST /work-history/:id/bullets/:bulletId` - Link bullet (JBA-01)
   - `DELETE /work-history/:id/bullets/:bulletId` - Unlink bullet (JBA-03)
   - `GET /work-history/:id/bullets` - Get bullets (JBA-02)

3. **Add date overlap validation**:
   - Check for overlapping dates on create
   - Check for overlapping dates on update when dates change
   - Return BadRequestException with clear message if overlap detected

4. **Handle bullet associations in update**:
   - When bulletIds provided in UpdateWorkHistoryDto, update the relation

**Verification:**
- All CRUD endpoints respond correctly
- Date overlap returns 400 error with message
- Bullet linking/unlinking works correctly
- Ownership verified for all operations

---

## Execution Order

| Wave | Task | Depends On |
|------|------|------------|
| 1 | Task 1: Prisma Schema | None |
| 2 | Task 2: Module Structure | Task 1 (needs Prisma client) |
| 3 | Task 3: CRUD Implementation | Task 2 |

## Notes

- Follow exact patterns from Jobs module (jobs.controller.ts, jobs.service.ts)
- Use implicit many-to-many for bullet associations (cleaner, less boilerplate)
- Implement date overlap in application layer for better error messages
- Test ownership verification thoroughly (security requirement)
- Adjacent dates (end of one = start of next) should NOT be considered overlapping
