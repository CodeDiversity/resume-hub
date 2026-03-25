# Phase 122: Application Integration - Research

**Researched:** 2026-03-22
**Domain:** Full-stack integration: NestJS DTOs, Prisma service, RTK Query hooks, MUI form/list components
**Confidence:** HIGH

## Summary

Phase 122 adds cover letter template linking to applications. The Prisma schema already has `coverLetterId` on `Application` (added in Phase 120), but the DTOs, service, and frontend form/list components do not yet handle it. This phase mirrors the existing `resumeId` pattern throughout: same DTO field pattern, same service validation, same form selector UX, same list column display.

**Primary recommendation:** Copy the `resumeId` selector pattern in `ApplicationForm.tsx` (lines 158-172) for the cover letter selector. Add `coverLetterId` to both DTOs, update service validation, update client types, and add the column to `ApplicationList.tsx`.

## User Constraints (from CONTEXT.md)

### Locked Decisions
- D-01: Add cover letter selector to ApplicationForm dialog alongside resume selector
- D-02: Add "Cover Letter" column to ApplicationList showing template name or "None"
- D-03: Dropdown shows "Name + Category" format: "Technical: Senior Engineer Cover"
- D-04: Direct null assignment via "No cover letter" option, no confirmation dialog
- D-05: Add coverLetterId field to CreateApplicationDto and UpdateApplicationDto

### Deferred Ideas (OUT OF SCOPE)
None -- discussion stayed within phase scope.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| APP-02 | User can select a cover letter template when creating or editing an application | Form selector mirrors resumeId pattern (ApplicationForm.tsx lines 158-172) |
| APP-03 | User can view which cover letter is linked to an application from the application detail view | "Cover Letter" column in ApplicationList (D-02, D-03) |
| APP-04 | User can remove a cover letter from an application (unlink) | "No cover letter" option in dropdown sets coverLetterId to null (D-04) |

## Standard Stack

No new npm packages required. Phase 122 uses only existing libraries already in the project.

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @mui/material | existing | MUI Dialog, FormControl, Select, MenuItem, TableCell | Already used for ApplicationForm and ApplicationList |
| @reduxjs/toolkit/query | existing | RTK Query hooks | Used for all API calls in this project |
| class-validator | existing | DTO validation decorators | Already used for CreateApplicationDto and UpdateApplicationDto |
| zod | existing | Client-side schema validation | Already used for ApplicationSchema in shared/forms |

**No new packages to install.**

## Architecture Patterns

### Project Structure
```
server/src/applications/
├── dto/
│   ├── create-application.dto.ts     # Add coverLetterId?: string
│   └── update-application.dto.ts     # Add coverLetterId?: string
├── applications.service.ts          # Validate & pass coverLetterId to Prisma

client/src/features/applications/components/
├── ApplicationForm.tsx               # Add cover letter selector after resumeId
└── ApplicationList.tsx               # Add "Cover Letter" column

client/src/services/
└── applications.ts                   # Add coverLetterId to types

shared/src/forms/
└── application-tracking.schema.ts   # Add coverLetterId to zod schema
```

### Pattern 1: resumeId Selector Mirror
**What:** Add coverLetterId FormControl/Select immediately after resumeId selector in ApplicationForm.tsx
**When to use:** When adding optional relation selector to a form
**Source:** ApplicationForm.tsx lines 158-172 (existing resumeId pattern)
```tsx
<FormControl fullWidth>
  <InputLabel>Cover Letter (optional)</InputLabel>
  <Select {...register('coverLetterId')} label="Cover Letter (optional)" defaultValue="">
    <MenuItem value="">No cover letter</MenuItem>
    {coverLetterTemplates.map((template) => (
      <MenuItem key={template.id} value={template.id}>
        {template.category}: {template.name}
      </MenuItem>
    ))}
  </Select>
</FormControl>
```

### Pattern 2: List Column for Optional Relation
**What:** Add TableCell showing template name or muted em-dash when null
**When to use:** When displaying an optional linked entity in a table
**Source:** 122-UI-SPEC.md (approved design contract)
```tsx
<TableCell>
  {application.coverLetterId
    ? templateNameMap[application.coverLetterId] ?? 'Unknown'
    : <Typography variant="body2" color="text.secondary">—</Typography>
  }
</TableCell>
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Cover letter template lookup | Custom fetch logic | useGetCoverLetterTemplatesQuery | Already exported from coverLetterTemplatesApi.ts, handles loading/error states, caching |
| Template name display in list | Separate API call per row | Build templateNameMap from single useGetCoverLetterTemplatesQuery call | Prevents N+1 query problem, O(1) lookup per row |

**Key insight:** The coverLetterTemplatesApi already provides all hooks needed. No new API endpoints or queries required.

## Backend Changes Detail

### DTOs

**CreateApplicationDto** (`server/src/applications/dto/create-application.dto.ts`):
```typescript
@IsString()
@IsOptional()
coverLetterId?: string;
```

**UpdateApplicationDto** (`server/src/applications/dto/update-application.dto.ts`):
```typescript
@IsString()
@IsOptional()
coverLetterId?: string;
```

### Service Validation Pattern

In `ApplicationsService.create()` and `.update()`, add this check after the resumeId check:
```typescript
// Verify coverLetterId belongs to authenticated user (if provided)
if (coverLetterId) {
  const template = await this.prisma.coverLetterTemplate.findFirst({
    where: { id: coverLetterId, userId },
  });
  if (!template) {
    throw new BadRequestException('Cover letter template not found or does not belong to user');
  }
}
```

### Client Types

**applications.ts** -- Add to all three interfaces:
```typescript
interface Application {
  // ...
  coverLetterId?: string;
}

interface CreateApplicationDto {
  // ...
  coverLetterId?: string;
}

interface UpdateApplicationDto {
  // ...
  coverLetterId?: string;
}
```

### Zod Schema

**application-tracking.schema.ts** -- Add to ApplicationSchema:
```typescript
export const ApplicationSchema = z.object({
  // ... existing fields
  coverLetterId: z.string().optional(),
});
```

## Common Pitfalls

### Pitfall 1: Forgetting coverLetterId in onSubmit payload
**What goes wrong:** Form selects a cover letter but the API call does not include coverLetterId in the payload, so the link is never saved.
**Why it happens:** The form register call for coverLetterId exists, but `onFormSubmit` destructures only the fields in `ApplicationFormData` and constructs `submitData` manually.
**How to avoid:** Add `coverLetterId: data.coverLetterId || undefined` to the submitData construction (similar to resumeId line 121).
**Warning signs:** Selected template appears to work but is not persisted after form close/open.

### Pitfall 2: List showing "Unknown" for valid template ID
**What goes wrong:** Application has coverLetterId set, but templateNameMap lookup returns "Unknown".
**Why it happens:** templateNameMap is derived from the coverLetterTemplates query, but the Application type does not include coverLetterId as a field, so the lookup key is always undefined.
**How to avoid:** Ensure Application type in applications.ts includes `coverLetterId?: string`. Confirm ApplicationList imports the updated type.

### Pitfall 3: Prisma relation not included in query results
**What goes wrong:** coverLetterId is saved correctly but the list display does not show template names.
**Why it happens:** Prisma findMany/findFirst in `applications.service.ts` uses `include: { job: true }` but does not include `coverLetter: true` for the list queries.
**How to avoid:** Add `coverLetter: true` to the include object in `findAll()`, `findByStage()`, and `findOne()` service methods (matching the existing job/resume include pattern).

### Pitfall 4: Not clearing coverLetterId on reset for new application
**What goes wrong:** Creating a new application immediately after editing one pre-fills the previous cover letter.
**Why it happens:** `useEffect` reset block handles `jobId`, `resumeId`, `stage`, `notes`, `appliedDate` but not `coverLetterId`.
**How to avoid:** Add `coverLetterId: ''` to the defaultValues in reset block (lines 107-114), matching the existing pattern for resumeId.

## Code Examples

### Form submit data construction (mirrors line 119-127)
```typescript
const onFormSubmit = (data: ApplicationFormData) => {
  const submitData: CreateApplicationDto | UpdateApplicationDto = {
    jobId: data.jobId,
    resumeId: data.resumeId || undefined,
    coverLetterId: data.coverLetterId || undefined,  // ADD THIS LINE
    stage: data.stage,
    notes: data.notes || undefined,
    appliedDate: data.appliedDate,
  };
  onSubmit(submitData);
  onClose();
};
```

### Service findAll with coverLetter include
```typescript
async findAll(userId: string) {
  return this.prisma.application.findMany({
    where: { userId },
    include: {
      job: true,
      coverLetter: true,  // ADD THIS
    },
    orderBy: {
      appliedDate: 'desc',
    },
  });
}
```

### List templateNameMap derivation
```typescript
const { data: coverLetterTemplates = [] } = useGetCoverLetterTemplatesQuery();
const templateNameMap = coverLetterTemplates.reduce((acc, t) => {
  acc[t.id] = `${t.category}: ${t.name}`;
  return acc;
}, {} as Record<string, string>);
```

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Jest (existing project test infrastructure) |
| Config file | jest.config.* (existing) |
| Quick run command | `npm test -- --testPathPattern="applications" --passWithNoTests` |
| Full suite command | `npm test` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| APP-02 | Cover letter selector visible in form | unit | `npm test -- --testPathPattern="ApplicationForm" -x` | check |
| APP-02 | Selector shows templates in "Category: Name" format | unit | `npm test -- --testPathPattern="ApplicationForm" -x` | check |
| APP-02 | Selected template persisted in submitData | unit | `npm test -- --testPathPattern="applications.service" -x` | check |
| APP-03 | ApplicationList shows "Cover Letter" column | unit | `npm test -- --testPathPattern="ApplicationList" -x` | check |
| APP-03 | Column shows template name or "—" when null | unit | `npm test -- --testPathPattern="ApplicationList" -x` | check |
| APP-04 | "No cover letter" option sets coverLetterId to null | unit | `npm test -- --testPathPattern="applications.service" -x` | check |

### Wave 0 Gaps
- None -- existing test infrastructure (jest.config.*, __tests__ directories) covers this phase. No new test files or framework installation required.

## Sources

### Primary (HIGH confidence)
- `server/prisma/schema.prisma` lines 122-144 -- Application model with coverLetterId already defined
- `client/src/features/applications/components/ApplicationForm.tsx` lines 158-172 -- resumeId selector pattern to mirror
- `client/src/features/coverLetters/coverLetterTemplatesApi.ts` -- useGetCoverLetterTemplatesQuery already exported
- `server/src/applications/dto/create-application.dto.ts` -- DTO pattern to extend
- `server/src/applications/applications.service.ts` -- Service validation pattern to extend

### Secondary (MEDIUM confidence)
- `.planning/phases/122-application-integration/122-UI-SPEC.md` -- Approved design contract for form label, column header, dropdown format
- `.planning/phases/122-application-integration/122-CONTEXT.md` -- Locked implementation decisions D-01 through D-05
- `client/src/features/applications/components/ApplicationList.tsx` -- Table structure for column placement

### Tertiary (LOW confidence)
- None

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- only uses existing project dependencies, no new packages
- Architecture: HIGH -- mirrors established resumeId pattern exactly
- Pitfalls: HIGH -- patterns are clear from existing code, edge cases well-understood

**Research date:** 2026-03-22
**Valid until:** 2026-04-22 (30 days -- stable backend/frontend patterns)
