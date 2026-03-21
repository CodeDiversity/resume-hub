# Stack Research: Cover Letter Templates

**Domain:** Cover Letter Template Library with Multi-Variant Support
**Researched:** 2026-03-21
**Confidence:** MEDIUM

*Note: This research extends the existing Resume Hub stack (React, RTK Query, Prisma, Express, TypeScript). Only new/changed elements for Cover Letters are documented.*

## Executive Summary

**No new npm packages are required for the MVP.** The existing infrastructure can handle all cover letter requirements:

- @react-pdf/renderer (already installed) for PDF generation
- Plain text with `{{variable}}` token syntax for dynamic content
- Prisma schema extension for CoverLetter model
- RTK Query API pattern (mirrors existing features)

## Recommended Stack

### Core Technologies (Extension of Existing)

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|----------------|
| @react-pdf/renderer | ^4.3.2 | PDF generation | Already in use for resume PDFs. Reuse same library and patterns. Cover letter PDF layout is simpler (single-page letter format). |
| react-pdf-tailwind | ^3.0.0 | PDF styling | Already in use. Provides familiar tailwind-like syntax for PDF styles. |

### No New Packages Required

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| Content storage | Plain text | Rich text editor | ATS readability; cover letters are short-form; matches existing bullet pattern |
| Variable replacement | String.replace() | Template engine library | Simple find/replace sufficient; no need for Handlebars/Mustache |
| PDF generation | @react-pdf/renderer (existing) | html-pdf-node | Already installed; same pattern as resume PDFs |

## Data Model Design

### Cover Letter Content Approach

**Plain Text with Token Variables (not rich text):**
- Cover letter content stored as plain text string with `{{variable}}` placeholders
- Token replacement happens at render time using string.replace() pipeline
- Standard tokens: `{{user_name}}`, `{{user_email}}`, `{{company_name}}`, `{{job_title}}`, `{{date}}`

**Why not rich text:**
- ATS systems parse plain text more reliably
- User content (bullets, jobs) already uses plain text in this codebase
- Cover letters are linear content; formatting overhead not justified
- PDF rendering applies consistent styling without content-level formatting

### Prisma Schema Extension

```prisma
model CoverLetter {
  id          String   @id @default(cuid())
  name        String              // User-facing name for the template
  category    String              // e.g., "Technical", "Management", "Executive"
  content     String              // Plain text with {{variable}} tokens
  themeColor  String   @default("#333333")
  fontFamily  String   @default("Roboto")
  isDefault   Boolean  @default(false)
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Optional: link specific cover letter instances to applications
  applicationId String?
  application   Application? @relation(fields: [applicationId], references: [id], onDelete: SetNull)

  @@index([userId])
  @@index([category])
}
```

### Application Model Extension

```prisma
// Add to existing Application model:
model Application {
  // ... existing fields ...
  coverLetterId  String?
  coverLetter    CoverLetter? @relation(fields: [coverLetterId], references: [id], onDelete: SetNull)
}
```

## Variable Token System

### Standard Token Set

| Token | Source | Example |
|-------|--------|---------|
| `{{user_name}}` | User.fullName | "Jane Smith" |
| `{{user_email}}` | User.email | "jane@example.com" |
| `{{user_phone}}` | User.phone | "(555) 123-4567" |
| `{{user_location}}` | User.city + User.state | "San Francisco, CA" |
| `{{company_name}}` | Job.company | "Acme Corp" |
| `{{job_title}}` | Job.title | "Senior Software Engineer" |
| `{{manager_name}}` | Job.contactName (if extracted) | "John Doe" |
| `{{date}}` | Runtime | "March 21, 2026" |

### Token Replacement Implementation

```typescript
interface TokenContext {
  user?: { fullName?: string; email?: string; phone?: string; city?: string; state?: string };
  job?: { company?: string; title?: string; contactName?: string };
  applicationDate?: Date;
}

function replaceTokens(content: string, context: TokenContext): string {
  let result = content;

  if (context.user) {
    result = result
      .replace(/\{\{user_name\}\}/g, context.user.fullName || '')
      .replace(/\{\{user_email\}\}/g, context.user.email || '')
      .replace(/\{\{user_phone\}\}/g, context.user.phone || '')
      .replace(/\{\{user_location\}\}/g, [context.user.city, context.user.state].filter(Boolean).join(', '));
  }

  if (context.job) {
    result = result
      .replace(/\{\{company_name\}\}/g, context.job.company || '')
      .replace(/\{\{job_title\}\}/g, context.job.title || '')
      .replace(/\{\{manager_name\}\}/g, context.job.contactName || '');
  }

  if (context.applicationDate) {
    result = result.replace(/\{\{date\}\}/g, context.applicationDate.toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    }));
  }

  return result;
}
```

## PDF Rendering Approach

### Reuse Existing @react-pdf/renderer Pattern

Cover letter PDF rendering follows the same pattern as Resume PDF:

1. **Template Registry**: Create `coverLetterTemplateRegistry` mirroring `templateRegistry` pattern
2. **CoverLetterPDF Component**: Receives rendered content + styling props, selects template
3. **Simple Layout**: Cover letters use a single-column letter layout (not multi-section like resume)

### Cover Letter PDF Layout (New Component)

```
Document (A4/Letter)
  └── Page
        └── View (header area)
        │     └── Text (user contact info)
        │     └── Text (date)
        │     └── Text (recipient info - if available)
        └── View (greeting)
        │     └── Text ({{greeting}})
        └── View (body - pre-rendered content with tokens replaced))
        └── View (closing)
              └── Text (signature block)
```

### Styling Reuse

| Resume Concept | Cover Letter Equivalent |
|----------------|------------------------|
| templateId | coverLetterTemplateId (simpler set: "classic", "modern", "minimal") |
| themeColor | themeColor (reused) |
| fontFamily | fontFamily (reused) |

## API Design Pattern

### Endpoints (mirrors existing CRUD patterns)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | /cover-letters | List user's cover letter templates |
| POST | /cover-letters | Create cover letter template |
| GET | /cover-letters/:id | Get single cover letter |
| PATCH | /cover-letters/:id | Update cover letter |
| DELETE | /cover-letters/:id | Delete cover letter |
| POST | /cover-letters/:id/render | Render with tokens replaced (returns processed content) |

### DTO Pattern (mirrors existing services)

```typescript
// create-cover-letter.dto.ts
export class CreateCoverLetterDto {
  @IsString()
  name: string;

  @IsString()
  category: string;

  @IsString()
  content: string;

  @IsOptional()
  @IsString()
  themeColor?: string;

  @IsOptional()
  @IsString()
  fontFamily?: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}
```

### RTK Query Pattern (mirrors existing features)

```typescript
// coverLettersApi.ts (mirrors applicationsApi.ts pattern)
export const coverLettersApi = createApi({
  reducerPath: 'coverLettersApi',
  baseQuery: fetchBaseQuery({ baseUrl: `${API_BASE}/cover-letters` }),
  endpoints: (builder) => ({
    getCoverLetters: builder.query<CoverLetter[], void>({
      query: () => '/',
    }),
    createCoverLetter: builder.mutation<CoverLetter, CreateCoverLetterDto>({
      query: (body) => ({ method: 'POST', body }),
    }),
    // ... update, delete endpoints
  }),
});
```

## Installation

```bash
# No new packages required
# All necessary packages (@react-pdf/renderer, react-pdf-tailwind) already installed
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Plain text + tokens | Rich text (HTML/Markdown) | If users demand inline formatting (bolding, lists) |
| Single category field | Separate variants table | If many variants per template needed (v2+) |
| Client-side token replace | Server-side render to PDF | If PDF must be pre-generated and stored |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Quill/Draft.js or other rich text editors | Overkill for single-author text content; ATS parsing complexity | Plain text textarea with token autocomplete hints |
| Block-based content (Notion-style) | Cover letters are linear, not compositional | Single content field with tokens |
| Pre-generated PDF storage | Simplicity of token replacement at render; storage bloat | Render on-demand at PDF generation time |

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| @react-pdf/renderer@^4.3.2 | React 19 | Already in use. No conflict expected. |
| react-pdf-tailwind@^3.0.0 | @react-pdf/renderer@^4.0.0 | Already in use. No changes needed. |

## Sources

- **Resume Hub existing codebase** — Template registry pattern (templateRegistry.ts), Prisma schema (schema.prisma), Application service (applications.service.ts), PDF layout (PDFLayout.tsx)
- **@react-pdf/renderer documentation** — PDF generation approach
- **Existing BulletTemplate model** — Category field pattern for multi-variant support
- **ResumePdfPreviewPane.tsx** — PDF preview rendering pattern

---

*Stack research for: Cover Letter Template Library (v4.4)*
*Researched: 2026-03-21*
