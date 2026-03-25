# Phase 120: Data Model & Backend CRUD - Research

**Researched:** 2026-03-21
**Domain:** NestJS + Prisma backend CRUD, RTK Query client API
**Confidence:** HIGH

## Summary

Phase 120 establishes the backend foundation for cover letter templates: Prisma schema changes, NestJS controller/service CRUD, and RTK Query client API. This is pure infrastructure -- no UI, no PDF, no personalization. The implementation strictly mirrors established codebase patterns (Jobs CRUD, Resume-Application linking). No new npm packages are required.

**Primary recommendation:** Copy the Jobs module pattern verbatim -- same controller structure, same service ownership-check pattern, same DTO class-validator decorators, same RTK Query tag-based invalidation.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** CoverLetterTemplate model with id, userId, name, category, content (JSON), createdAt, updatedAt
- **D-02:** Application model extends with optional coverLetterId field (mirrors resumeId pattern)
- **D-03:** Content uses structured blocks: salutation, opening, body[], closing, signature
- **D-04:** Category is an open string field (not strict enum) -- "Technical", "Management", "Creative", etc.
- **D-05:** JSON content validated to have: salutation (string), opening (string), body (string array), closing (string), signature (string)
- **D-06:** Template names are NOT unique per user -- user can have multiple templates with same name
- **D-07:** Endpoint path: `/cover-letter-templates`
- **D-08:** Standard CRUD: POST, GET, PATCH, DELETE with userId scoped to authenticated user

### Deferred Ideas

None -- discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CL-01 | User can create a cover letter template with title, content (structured sections), and category | CoverLetterTemplate model, create endpoint, CreateCoverLetterTemplateDto |
| CL-02 | User can view a list of all their cover letter templates | GET /cover-letter-templates, findAll service method |
| CL-03 | User can edit an existing cover letter template | PATCH endpoint, UpdateCoverLetterTemplateDto |
| CL-04 | User can delete a cover letter template | DELETE endpoint, remove service method |
| CL-06 | Cover letter templates support categories: Technical, Management, Creative | category field on model, open string (no enum) |
| APP-01 | Application model includes optional coverLetterId reference | Prisma schema change on Application model |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @nestjs/common | established | Controller decorators, DI, HttpCode | Required by all server features |
| @prisma/client | established | Database ORM | Used for all data access |
| class-validator | established | DTO validation decorators | Used by all existing DTOs |
| @reduxjs/toolkit | established | RTK Query API | Used for all client API calls |

**No new npm packages required** -- confirmed by `.planning/research/SUMMARY.md`.

### Server File Structure to Create

```
server/src/cover-letter-templates/
├── cover-letter-templates.module.ts     # NestJS module (imports PrismaModule, provides service+controller)
├── cover-letter-templates.controller.ts  # CRUD endpoints: POST, GET, PATCH, DELETE /cover-letter-templates
├── cover-letter-templates.service.ts    # Prisma CRUD with userId ownership checks
└── dto/
    ├── create-cover-letter-template.dto.ts
    └── update-cover-letter-template.dto.ts
```

### Client File Structure to Create

```
client/src/features/coverLetters/
├── coverLetterTemplatesApi.ts   # RTK Query API (tag-based cache invalidation)
└── types/coverLetter.d.ts       # TypeScript interface for CoverLetterTemplate
```

### Files to Modify

| File | Change | Pattern |
|------|--------|---------|
| `server/prisma/schema.prisma` | Add CoverLetterTemplate model; add coverLetterId to Application | Mirror Resume relation pattern |
| `server/src/app.module.ts` | Import CoverLetterTemplatesModule | Same as JobsModule |
| `client/src/app/store.ts` | Register coverLetterTemplatesApi | Same pattern as applicationsApi |

## Architecture Patterns

### Pattern 1: NestJS CRUD Controller
**What:** Standard REST controller with @UseGuards(JwtAuthGuard), userId from request
**When to use:** All server CRUD endpoints
**Example:**
```typescript
// Source: server/src/jobs/jobs.controller.ts
@Controller('cover-letter-templates')
@UseGuards(JwtAuthGuard)
export class CoverLetterTemplatesController {
  constructor(private readonly service: CoverLetterTemplatesService) {}

  @Post() @HttpCode(HttpStatus.CREATED)
  async create(@Request() req: any, @Body() dto: CreateCoverLetterTemplateDto) {
    return this.service.create(req.user.id, dto);
  }

  @Get() async findAll(@Request() req: any) {
    return this.service.findAll(req.user.id);
  }

  @Get(':id') async findOne(@Request() req: any, @Param('id') id: string) {
    return this.service.findOne(id, req.user.id);
  }

  @Patch(':id') async update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateCoverLetterTemplateDto) {
    return this.service.update(id, req.user.id, dto);
  }

  @Delete(':id') @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Request() req: any, @Param('id') id: string) {
    return this.service.remove(id, req.user.id);
  }
}
```

### Pattern 2: Service with Ownership Check
**What:** Every service method verifies the resource belongs to the requesting user before mutating
**When to use:** All user-scoped data access
**Example:**
```typescript
// Source: server/src/jobs/jobs.service.ts
async findOne(id: string, userId: string) {
  return this.prisma.coverLetterTemplate.findFirst({
    where: { id, userId },
  });
}

async update(id: string, userId: string, dto: UpdateCoverLetterTemplateDto) {
  const existing = await this.prisma.coverLetterTemplate.findFirst({
    where: { id, userId },
  });
  if (!existing) return null;
  return this.prisma.coverLetterTemplate.update({
    where: { id, userId },
    data: dto,
  });
}
```

### Pattern 3: RTK Query with Tag-Based Invalidation
**What:** API uses providesTags/invalidatesTags for automatic cache management
**When to use:** All client API definitions
**Example:**
```typescript
// Source: client/src/features/applications/applicationsApi.ts
export const coverLetterTemplatesApi = createApi({
  reducerPath: 'coverLetterTemplatesApi',
  baseQuery,
  tagTypes: ['CoverLetterTemplate'],
  endpoints: (builder) => ({
    getCoverLetterTemplates: builder.query<CoverLetterTemplate[], void>({
      query: () => '/cover-letter-templates',
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'CoverLetterTemplate' as const, id })), 'CoverLetterTemplate']
          : ['CoverLetterTemplate'],
    }),
    createCoverLetterTemplate: builder.mutation<CoverLetterTemplate, CreateCoverLetterTemplateDto>({
      query: (dto) => ({ url: '/cover-letter-templates', method: 'POST', body: dto }),
      invalidatesTags: ['CoverLetterTemplate'],
    }),
    // ... update + delete mutations
  }),
});
```

### Pattern 4: DTO with class-validator
**What:** DTOs use @IsString, @IsOptional, @MaxLength decorators for validation
**When to use:** All create/update endpoints
**Example:**
```typescript
// Source: server/src/jobs/dto/create-job.dto.ts (adapted)
export class CreateCoverLetterTemplateDto {
  @IsString() @MaxLength(200)
  name: string;

  @IsString() @MaxLength(100)
  category: string;

  @ValidateNested()
  @Type(() => CoverLetterContentDto)
  content: CoverLetterContentDto;
}
```

### Pattern 5: Prisma JSON Content with Nested Validation
**What:** JSON column content validated using class-validator nested DTOs
**When to use:** Structured content stored as JSON in Prisma
**Note:** The content JSON must be validated at the DTO level (D-05) because Prisma's Json type accepts any JSON.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| UserId scoping | Custom middleware | userId from `req.user.id` in controller | All existing controllers do this -- consistent |
| Cache invalidation | Manual fetch refetching | RTK Query tagTypes + invalidatesTags | Used everywhere in codebase |
| DTO validation | Manual checks | class-validator decorators | Established pattern in every DTO |
| Prisma service | New PrismaService class | Import from `../prisma/prisma.service.ts` | Already provided globally via PrismaModule |
| Ownership check | Implicit or skip | Explicit findFirst before update/delete | Standard pattern in all existing services |

**Key insight:** Every pattern for this phase is already established and used consistently across Jobs, Resumes, Applications, Bullets, and all other features. Deviate only when existing patterns conflict with phase decisions.

## Runtime State Inventory

This is a greenfield feature (new model, new API) -- no rename/refactor/migration. Runtime state inventory is not applicable.

| Category | Status |
|----------|--------|
| Stored data | N/A -- new model, no existing data |
| Live service config | N/A -- new API, no external service configs reference it |
| OS-registered state | N/A -- no OS-level registrations |
| Secrets/env vars | N/A -- no new secrets |
| Build artifacts | N/A -- new feature, no stale artifacts |

## Common Pitfalls

### Pitfall 1: Forgetting Application Model Changes
**What goes wrong:** Application.coverLetterId is added but the UpdateApplicationDto is not updated, causing TypeScript errors in later phases.
**Why it happens:** APP-01 is in this phase but the Application update flow is handled in phase 122. The UpdateApplicationDto must already accept coverLetterId so phase 122 can use it.
**How to avoid:** Include coverLetterId in UpdateApplicationDto and CreateApplicationDto in this phase, even though UI integration is deferred.
**Warning signs:** TypeScript errors in ApplicationForm when trying to set coverLetterId in phase 122.

### Pitfall 2: JSON Content Not Validated at DTO Boundary
**What goes wrong:** Invalid content structure (e.g., body as string instead of string[]) is accepted by the API.
**Why it happens:** Prisma's Json type accepts any JSON value. D-05 requires specific structure.
**How to avoid:** Use class-validator @ValidateNested on a CoverLetterContentDto with IsArray, IsString, etc.
**Warning signs:** Phase 124 personalization engine receives malformed content.

### Pitfall 3: Missing UserId Index on CoverLetterTemplate
**What goes wrong:** List queries are slow at scale.
**Why it happens:** Forgetting @@index([userId]) on the model.
**How to avoid:** Copy from Resume model: `@@index([userId])`.
**Warning signs:** Prisma schema review.

## Code Examples

### Prisma Schema Change
```prisma
// Source: server/prisma/schema.prisma (adapted from Resume model)
model CoverLetterTemplate {
  id        String   @id @default(cuid())
  name      String
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  category  String   // "Technical", "Management", "Creative" -- open string
  content   Json     // { salutation, opening, body: string[], closing, signature }
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([userId])
}

// Add to Application model:
model Application {
  // ... existing fields ...
  resumeId       String?
  resume         Resume?  @relation(...)
  coverLetterId  String?  // NEW: optional link to cover letter
  // ... existing fields ...
}
```

### Content DTOs
```typescript
// create-cover-letter-template.dto.ts
export class CoverLetterContentDto {
  @IsString() salutation: string;
  @IsString() opening: string;
  @IsArray() @ArrayMinSize(1) @IsString({ each: true })
  body: string[];
  @IsString() closing: string;
  @IsString() signature: string;
}

export class CreateCoverLetterTemplateDto {
  @IsString() @MaxLength(200)
  name: string;

  @IsString() @MaxLength(100)
  category: string;

  @ValidateNested()
  @Type(() => CoverLetterContentDto)
  content: CoverLetterContentDto;
}
```

## State of the Art

This phase establishes patterns identical to the existing codebase. No new architectural approaches.

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| N/A | Greenfield feature following existing patterns | N/A | N/A |

**No deprecated approaches:** All patterns used in this phase are current codebase standards.

## Open Questions

1. **Should CoverLetterTemplate have a relation to User directly, or rely on userId field only?**
   - What we know: Resume model uses `@relation(fields: [userId], references: [id], onDelete: Cascade)` and has a `user User` field.
   - What's unclear: None -- the architecture doc and CONTEXT.md both specify `userId String` with a User relation, same as Resume.
   - Recommendation: Follow Resume pattern exactly.

2. **Should the CoverLetterTemplate list endpoint support category filtering?**
   - What we know: CL-06 specifies categories exist, but CL-02 (list) doesn't mention filtering.
   - What's unclear: Whether category filtering should be in this phase or deferred.
   - Recommendation: Add optional query param `?category=Technical` as a future-proofing measure -- simple to implement, follows REST conventions, avoids another phase change.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Jest (server), Jest + React Testing Library (client) |
| Config file | `server/jest.config.js`, `client/jest.config.ts` |
| Quick run command | `npm run test:ci` (root) -- runs both client + server |
| Full suite command | Same as quick (monorepo test) |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CL-01 | Create cover letter template | Unit (service) | `npx jest server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts -x` | No -- Wave 0 gap |
| CL-02 | List all templates for user | Unit (service) | `npx jest server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts -x` | No -- Wave 0 gap |
| CL-03 | Edit existing template | Unit (service) | `npx jest server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts -x` | No -- Wave 0 gap |
| CL-04 | Delete template | Unit (service) | `npx jest server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts -x` | No -- Wave 0 gap |
| CL-06 | Category field on model | Unit (schema) | Schema validation via Prisma generate | No -- Wave 0 gap |
| APP-01 | Application.coverLetterId | Unit (schema) | Schema validation via Prisma generate | No -- Wave 0 gap |

### Sampling Rate
- **Per task commit:** `cd server && npm test -- --testPathPattern="cover-letter-templates" --passWithNoTests`
- **Per wave merge:** Full `npm run test:ci` at root
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts` -- covers CL-01, CL-02, CL-03, CL-04
- [ ] `server/src/cover-letter-templates/__tests__/cover-letter-templates.controller.spec.ts` -- covers HTTP layer
- [ ] `client/src/features/coverLetters/__tests__/coverLetterTemplatesApi.test.ts` -- covers RTK Query API
- [ ] Framework install: None -- Jest already configured for both server and client

## Sources

### Primary (HIGH confidence)
- `server/src/jobs/jobs.controller.ts` -- NestJS controller CRUD pattern
- `server/src/jobs/jobs.service.ts` -- Service ownership-check pattern, Prisma CRUD
- `server/src/jobs/jobs.module.ts` -- NestJS module structure
- `server/prisma/schema.prisma` -- Prisma conventions, relation patterns
- `client/src/features/applications/applicationsApi.ts` -- RTK Query tag-based invalidation
- `client/src/app/store.ts` -- RTK API registration pattern
- `.planning/research/ARCHITECTURE.md` -- Cover letter data model, Application linking

### Secondary (HIGH confidence)
- `server/src/jobs/dto/create-job.dto.ts` -- class-validator decorator patterns
- `server/src/jobs/__tests__/jobs.service.spec.ts` -- Jest test pattern for service layer

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- all libraries/patterns already established in codebase
- Architecture: HIGH -- mirrors existing patterns exactly
- Pitfalls: HIGH -- based on existing codebase patterns, not speculation

**Research date:** 2026-03-21
**Valid until:** 90 days (stable NestJS/Prisma stack)
