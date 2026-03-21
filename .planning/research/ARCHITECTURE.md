# Architecture Research: Cover Letter Templates

**Domain:** Cover letter template system integrated with job application tracking
**Researched:** 2026-03-21
**Confidence:** HIGH

## Executive Summary

Cover letter templates should be modeled as **user-owned resources** (like Resumes) that can be **optionally linked to Applications**. The existing `Application` model already has `resumeId` -- we should mirror this pattern with `coverLetterId`. This keeps the architecture consistent, allows reusable templates, and enables per-application customization without duplication.

**Key architectural decision:** Cover letter content should be stored as **structured blocks** (salutation, intro, body paragraphs, closing) rather than a single text blob. This mirrors how Resume sections work and enables job-specific customization without creating copies.

---

## How Cover Letters Integrate with Existing Architecture

### Data Model Changes

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Application                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│  id           String                                                          │
│  jobId        String → Job                                                     │
│  resumeId     String? → Resume (optional, existing)                          │
│  coverLetterId String? → CoverLetterTemplate (NEW)                            │
│  stage        ApplicationStage                                                 │
│  ...                                                                      │
└─────────────────────────────────────────────────────────────────────────────┘
                                   │
                                   │ optional 1:1
                                   ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         CoverLetterTemplate                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│  id           String   @id @default(cuid())                                  │
│  name         String   e.g., "Technical Role - Standard"                     │
│  userId       String   → User (owner)                                        │
│  category     String   e.g., "Technical", "Management", "Executive"            │
│  content      Json     Structured blocks (see below)                         │
│  createdAt    DateTime @default(now())                                        │
│  updatedAt    DateTime @updatedAt                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Content Structure (Json column)

```typescript
interface CoverLetterContent {
  salutation: string;       // "Dear Hiring Manager,"
  opening: string;          // First paragraph hook
  body: string[];           // Array of body paragraphs
  closing: string;           // Final paragraph / call to action
  signature: string;         // "Best regards," or similar
}

// Example:
{
  salutation: "Dear {{managerName}},",
  opening: "I am excited to apply for the {{title}} position at {{company}}...",
  body: [
    "In my previous role at {{prevCompany}}, I led a team of 5 engineers...",
    "My experience with {{skill1}} and {{skill2}} directly aligns with..."
  ],
  closing: "I would welcome the opportunity to discuss how my background...",
  signature: "Best regards"
}
```

### Why Structured Blocks Over Plain Text

| Approach | Pros | Cons |
|----------|------|------|
| **Plain text** | Simple to store, familiar | Hard to customize per-job without full copy |
| **Structured blocks** | Easy to swap paragraphs, supports variables, mirrors resume sections | Slightly more complex UI |

**Decision:** Structured blocks. This matches how Resume `sections` work (`title` + `bulletIds`), making the UX patterns consistent. Users can swap the "body" paragraph while keeping salutation/closing intact.

---

## Prisma Schema Changes

```prisma
model CoverLetterTemplate {
  id        String   @id @default(cuid())
  name      String
  userId    String
  user      User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  category  String                    // "Technical", "Management", etc.
  content   Json                      // Structured content blocks
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([userId])
}

model Application {
  // ... existing fields ...
  resumeId       String?
  resume         Resume? @relation(...)
  coverLetterId  String?              // NEW: optional link to cover letter
  // ... existing fields ...
}
```

---

## API Endpoints

Follow the existing NestJS pattern used by Resumes and Applications.

### Cover Letter Templates (`/cover-letter-templates`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/cover-letter-templates` | List all templates for user |
| GET | `/cover-letter-templates/:id` | Get single template |
| POST | `/cover-letter-templates` | Create new template |
| PATCH | `/cover-letter-templates/:id` | Update template |
| DELETE | `/cover-letter-templates/:id` | Delete template |

### DTO Pattern

```typescript
// CreateCoverLetterTemplateDto
{
  name: string;           // Required, max 200 chars
  category: string;       // e.g., "Technical", max 100 chars
  content: CoverLetterContent;
}

// UpdateCoverLetterTemplateDto
{
  name?: string;
  category?: string;
  content?: CoverLetterContent;
}
```

### Application Update

The `UpdateApplicationDto` gains an optional `coverLetterId` field:

```typescript
// In update-application.dto.ts
@IsString()
@IsOptional()
coverLetterId?: string;
```

---

## RTK Query Integration

Following the same pattern as `applicationsApi.ts`:

```typescript
// client/src/features/coverLetters/coverLetterTemplatesApi.ts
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
    // ... create, update, delete mutations
  }),
});
```

---

## Application Form Integration

The existing `ApplicationForm` has a resume selector. Extend it to include an optional cover letter selector:

```tsx
// In ApplicationForm.tsx
<FormControl fullWidth>
  <InputLabel>Cover Letter (optional)</InputLabel>
  <Select {...register('coverLetterId')} label="Cover Letter (optional)" defaultValue="">
    <MenuItem value="">No specific cover letter</MenuItem>
    {coverLetterTemplates.map((cl) => (
      <MenuItem key={cl.id} value={cl.id}>
        {cl.name} ({cl.category})
      </MenuItem>
    ))}
  </Select>
</FormControl>
```

**UX consideration:** The cover letter selector should appear after the resume selector, since cover letters are optional and secondary to resumes.

---

## PDF Generation

Cover letters require different PDF treatment than resumes:

| Aspect | Resume PDF | Cover Letter PDF |
|--------|-----------|------------------|
| Complexity | Complex multi-section layout | Simple letter format |
| Components | Multiple template types | Single letter template |
| Rendering | @react-pdf/renderer | @react-pdf/renderer or HTML-to-PDF |
| Length | Variable | Typically 1 page |

**Recommendation:** Create a simple `CoverLetterPDF` component using `@react-pdf/renderer` that:
1. Takes the user's profile data (name, email, phone, address)
2. Takes the job data (company, title, manager name if available)
3. Takes the cover letter content blocks
4. Renders a professional letter layout

The template registry pattern is overkill for cover letters -- a single standard letter format suffices. If multiple formats are needed later, apply the registry pattern then.

---

## Variable Substitution

Cover letters need to support dynamic content that fills in per-job:

| Variable | Source | Example |
|----------|--------|---------|
| `{{company}}` | Job.company | "Acme Corp" |
| `{{title}}` | Job.title | "Senior Engineer" |
| `{{managerName}}` | Job.customField or prompt | "Jane Smith" |
| `{{myName}}` | User.fullName | "John Doe" |
| `{{myEmail}}` | User.email | "john@email.com" |

**Implementation:** When generating a cover letter for an application:
1. Fetch the CoverLetterTemplate content
2. Replace `{{variable}}` patterns with actual values
3. Return the filled content for display/export

---

## Scalability Considerations

| Scale | Approach |
|-------|----------|
| 0-1k users | Single CoverLetterTemplate model is fine |
| 1k-100k users | Add index on `userId + category` for filtered queries |
| 100k+ users | Consider partitioning if template count explodes |

The cover letter template is a simple CRUD resource -- no complex queries or relationships that would strain the database.

---

## Anti-Patterns to Avoid

### 1. Embedding Cover Letters Directly in Applications

**Bad:** Storing cover letter content directly on `Application.coverLetterContent: string`

**Why:** Duplicates content across applications. If a user customizes a letter for one job, that customization is lost for future applications.

**Instead:** Reference a `CoverLetterTemplate` by ID. Customizations should either:
- Create a new template variant, or
- Store override flags on the Application (future enhancement)

### 2. Single Blob Text Content

**Bad:** `content: string` (entire letter as one text field)

**Why:** No reuse of salutation/closing across different body content. Forces full copy for any customization.

**Instead:** Structured blocks as defined above.

### 3. Multiple PDF Templates with Registry Pattern

**Bad:** Creating a `coverLetterTemplateRegistry` with multiple template types like resumes

**Why:** Cover letters have a standard format (letterhead, date, salutation, body, closing, signature). Multiple templates add complexity without user value.

**Instead:** Single letter format component. If demand emerges, add registry later.

---

## Recommended File Structure

```
server/src/
├── cover-letter-templates/
│   ├── cover-letter-templates.module.ts
│   ├── cover-letter-templates.controller.ts
│   ├── cover-letter-templates.service.ts
│   ├── dto/
│   │   ├── create-cover-letter-template.dto.ts
│   │   └── update-cover-letter-template.dto.ts

client/src/
├── features/
│   ├── coverLetters/
│   │   ├── coverLetterTemplatesApi.ts
│   │   ├── components/
│   │   │   ├── CoverLetterTemplateForm.tsx
│   │   │   ├── CoverLetterTemplateList.tsx
│   │   │   └── CoverLetterPreview.tsx
│   │   └── utils/
│   │       └── coverLetterVariableSubstitution.ts

shared/src/
├── cover-letter-templates.schema.ts
```

---

## Integration with Application Workflow

```
User selects Job
       │
       ▼
┌──────────────────────────────────┐
│     ApplicationForm opens        │
│  ┌────────────────────────────┐  │
│  │ Resume:    [Dropdown]     │  │
│  │ Cover Let: [Dropdown]     │  │
│  └────────────────────────────┘  │
└──────────────────────────────────┘
       │
       ▼ (on submit)
┌──────────────────────────────────┐
│   Application created with       │
│   resumeId + coverLetterId       │
└──────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────┐
│  Application Detail View         │
│  - View linked resume           │
│  - View/edit linked cover letter │
│  - Generate PDF for both         │
└──────────────────────────────────┘
```

---

## Confidence Assessment

| Area | Confidence | Reason |
|------|------------|--------|
| Data Model | HIGH | Mirrors existing Resume-Application pattern exactly |
| API Design | HIGH | Follows existing NestJS controller/service patterns |
| RTK Query | HIGH | Matches existing applicationsApi.ts patterns |
| PDF Generation | MEDIUM | Approach sound, but cover letter PDF not yet attempted |
| Variable Substitution | MEDIUM | Common pattern, implementation straightforward |

---

## Sources

- Existing Resume model and Application model (`server/prisma/schema.prisma`)
- Template registry pattern (`client/src/features/resumes/utils/templateRegistry.ts`)
- Applications API pattern (`server/src/applications/`, `client/src/features/applications/applicationsApi.ts`)
- Resume DTOs (`server/src/resumes/resumes.dto.ts`)
- ApplicationForm component (`client/src/features/applications/components/ApplicationForm.tsx`)
- Resume PDF rendering (`client/src/features/resumes/components/ResumePDF.tsx`)
