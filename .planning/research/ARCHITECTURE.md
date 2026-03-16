# Architecture: Form Validation with Zod

**Project:** Resume Hub v3.12
**Researched:** 2026-03-15
**Confidence:** HIGH

## Executive Summary

Resume Hub has a **shared package** (`@resume-hub/shared`) with Zod schemas already in place, but the server still uses class-validator DTOs and the client performs manual validation. This milestone should leverage the existing shared package architecture to implement unified Zod-based validation across both client and server.

**Key finding:** The infrastructure for shared validation already exists. The work is in migrating server DTOs to use shared Zod schemas and adding Zod-based form components to the client.

## Current Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client (React)                          │
│  ┌─────────────────┐    ┌──────────────────────────────────┐  │
│  │   Forms         │    │       RTK Query API              │  │
│  │ (manual state   │───▶│  (uses types from @shared)       │  │
│  │  validation)    │    │                                  │  │
│  └─────────────────┘    └──────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                            │ imports types from
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    @resume-hub/shared                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Zod Schemas (resumes.schema.ts, analysis.schema.ts)     │  │
│  │ - Already exports type: inferred from Zod schemas       │  │
│  │ - Already has zod as dependency                          │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                            │ NOT USED (currently)
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Server (NestJS)                             │
│  ┌────────────────────────┐    ┌────────────────────────────┐ │
│  │  class-validator DTOs  │    │   nestjs-zod installed    │ │
│  │ (duplicates schemas)    │    │   but not used           │ │
│  └────────────────────────┘    └────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

## Where Zod Schemas Live

### Current Location: `/shared/src/`

| File | Contents | Used By |
|------|----------|---------|
| `resumes.schema.ts` | Resume create/update schemas, ResumeSection | Client (types), NOT server |
| `analysis.schema.ts` | JobAnalysis schemas | Client (types) |
| `ai-resume-assistant.schema.ts` | AI assistant schemas | Client (types) |
| `resume-template-config.ts` | Template config constants | Both |
| `utils/normalization.ts` | Email/phone normalization | Both |

### Recommended Structure for v3.12

Add new schema files following the existing pattern:

```
shared/src/
├── forms/                     # NEW: Form-specific schemas
│   ├── jobs.schema.ts        # JobForm validation
│   ├── applications.schema.ts # ApplicationForm validation
│   ├── bullets.schema.ts      # BulletForm validation
│   └── common.schema.ts      # Shared: email, phone, url validators
├── resumes.schema.ts          # Existing
├── analysis.schema.ts         # Existing
└── index.ts                   # Export all
```

## How to Share Between Client and Server

### Option 1: Shared Package (Recommended)

The `@resume-hub/shared` package is already set up as an npm workspace dependency used by both client and server.

**Client usage:**
```typescript
// client/src/features/jobs/components/JobForm.tsx
import { z } from 'zod';
import { JobFormSchema } from '@shared/forms/jobs.schema';

export function JobForm() {
  const form = useForm({
    resolver: zodResolver(JobFormSchema),
  });
  // ...
}
```

**Server migration (using nestjs-zod):**
```typescript
// server/src/jobs/jobs.dto.ts (REPLACE with shared import)
import { ZodSchema, zodTransform } from 'nestjs-zod';
import { JobFormSchema } from '@shared/forms/jobs.schema';

export const CreateJobDto: ZodSchema = JobFormSchema;

@Controller('jobs')
export class JobsController {
  @Post()
  create(@Body() payload: CreateJobDto) { // nestjs-zod transforms automatically
    // payload is already typed as the inferred Zod type
  }
}
```

### Build Configuration

**Client needs zod as direct dependency** (currently only in shared):

```json
// client/package.json
{
  "dependencies": {
    "zod": "^3.23.8",
    "@hookform/resolvers": "^5.0.0",
    "react-hook-form": "^7.56.0"
  }
}
```

**Server already has zod and nestjs-zod** - just needs migration.

## Integration Points

### 1. RTK Query API Types (No Changes Needed)

The RTK Query already uses types from `@shared`:

```typescript
// client/src/features/resumes/resumesApi.ts
import type { Resume, CreateResumeDto, UpdateResumeDto } from '@shared/resumes.schema';
```

When schemas are updated in shared, types automatically propagate to:
- API mutation inputs
- Response types
- Generated hooks

### 2. Server Route Handlers

Migration path using nestjs-zod:

| Current | Target |
|---------|--------|
| `class-validator` DTOs | Zod schemas from `@shared` |
| `@Body() dto: DtoClass` | `@Body() payload: ZodSchema` |
| Manual transform/validate | Automatic with `nestjs-zod` |

### 3. Client Forms

New integration points:

| Form | Schema Location | Notes |
|------|-----------------|-------|
| BulletForm | `@shared/forms/bullets.schema.ts` | New schema needed |
| JobForm | `@shared/forms/jobs.schema.ts` | New schema needed |
| ApplicationForm | `@shared/forms/applications.schema.ts` | New schema needed |
| ResumeForm | `@shared/resumes.schema.ts` | Already exists, enhance |

## Data Flow with Zod Validation

```
User Input
    │
    ▼
┌─────────────────┐
│ React Form     │ ◀── Zod schema from @shared
│ (react-hook-   │
│  form + zod)   │
└────────┬────────┘
         │ Validates locally (real-time feedback)
         │
    ┌────▼─────┐
    │ Valid?   │
    └────┬─────┘
   Yes   │   No
    │    ▼
    │  Show inline errors
    │  (prevent submission)
    │
    ▼
RTK Query Mutation
    │
    ▼
┌─────────────────┐
│ Server         │ ◀── Same Zod schema from @shared
│ (nestjs-zod    │     (re-validates, defense in depth)
│  middleware)   │
└────────┬────────┘
         │
    ┌────▼─────┐
    │ Valid?   │
    └────┬─────┘
   Yes   │   No
    │    ▼
    │  400 Bad Request
    │
    ▼
Database (Prisma)
```

## Build Order

Given the dependencies, this is the recommended implementation order:

### Phase 1: Foundation
1. **Add zod + react-hook-form to client** - New dependencies
2. **Build shared/forms/common.schema.ts** - Email, phone, URL validators (used by multiple forms)
3. **Build shared/forms schema files** - For each form needing validation

### Phase 2: Server Migration
4. **Update server to use shared Zod schemas** - Replace class-validator DTOs with nestjs-zod
5. **Add server-side validation tests** - Verify schema coverage

### Phase 3: Client Integration
6. **Add useZodForm hook or wrapper** - Consistent form handling
7. **Update BulletForm** - First form to use Zod
8. **Update remaining forms** - Job, Application, Resume forms

### Phase 4: Polish
9. **Error message consistency** - Centralize error messages
10. **Real-time validation** - Enable on-change validation for all forms

## Modified vs New Components

### New Components
- `shared/src/forms/*.schema.ts` - New Zod schemas
- `client/src/hooks/useZodForm.ts` - Optional: custom hook for Zod + react-hook-form

### Modified Components
- `server/src/*/dtos.ts` - Replace with imports from @shared
- `server/src/main.ts` - Ensure nestjs-zod pipe is configured
- `client/src/features/*/components/*Form.tsx` - Add Zod validation

### No Changes Needed
- RTK Query API definitions (already use shared types)
- Prisma schema (validation is separate from DB constraints)

## Risk Assessment

| Risk | Mitigation |
|------|------------|
| Schema divergence between client/server | Single source of truth in @shared |
| Server validation redundancy | NestJS Zod transformer handles automatically |
| Form UX regression | Test real-time validation doesn't block typing |
| Bundle size increase | Zod is tree-shakeable, only import needed schemas |

## Confidence Assessment

| Area | Level | Notes |
|------|-------|-------|
| Schema location | HIGH | @shared already established |
| Client integration | HIGH | react-hook-form + zod is standard pattern |
| Server integration | MEDIUM | nestjs-zod installed but not configured |
| Type sharing | HIGH | Already working for resumes |

## Sources

- Shared package: `/shared/package.json` (zod ^3.23.8 already present)
- Server: `/server/package.json` (nestjs-zod ^5.1.1 installed)
- Client types: `/client/src/services/resumes.ts` (imports from @shared)
- RTK Query: `/client/src/features/resumes/resumesApi.ts` (uses shared types)
- Server DTOs: `/server/src/resumes/resumes.dto.ts` (class-validator - migration needed)

---
*Architecture research for: Zod-based form validation integration*
*Researched: 2026-03-15*
