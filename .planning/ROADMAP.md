# Roadmap: v4.4 Cover Letter Templates

**Milestone:** v4.4
**Started:** 2026-03-21
**Granularity:** fine (7 phases)

## Phases

- [x] **Phase 120: Data Model & Backend CRUD** - Prisma schema, NestJS controller/service, DTOs, RTK Query API (completed 2026-03-22)
- [x] **Phase 121: Template Library UI** - Create/Edit form components, list view with category filter, delete confirmation (completed 2026-03-22)
- [x] **Phase 122: Application Integration** - coverLetterId on Application, selection in ApplicationForm, link/unlink (completed 2026-03-22)
- [x] **Phase 123: Clone Feature** - Duplicate template, category management (completed 2026-03-22)
- [x] **Phase 124: Personalization Engine** - Variable substitution utility ({{company}}, {{jobTitle}}, {{hiringManager}}) (completed 2026-03-22)
- [x] **Phase 125: Preview** - Live preview modal with placeholder substitution display (completed 2026-03-22)
- [x] **Phase 126: PDF Generation** - CoverLetterPDF component, design token matching with resume (completed 2026-03-22)
- [x] **Phase 127: Template Registration Refactor** - Refactor resume template system for easier template addition (completed 2026-03-22)

## Phase Details

### Phase 120: Data Model & Backend CRUD

**Goal:** Backend foundation for cover letter template management

**Depends on:** Nothing (foundation)

**Requirements:** CL-01, CL-02, CL-03, CL-04, CL-06, APP-01

**Success Criteria** (what must be TRUE):
1. CoverLetterTemplate model exists in Prisma schema with title, content (JSON structured blocks), and category fields
2. NestJS CoverLetterTemplatesController exposes create, read, update, delete endpoints following existing patterns
3. CoverLetterTemplatesService implements business logic with proper validation
4. DTOs enforce input validation for create/update operations
5. RTK Query coverLetterTemplatesApi slice provides CRUD operations with tag-based cache invalidation
6. Application model includes optional coverLetterId field

**Plans:** 2/2 plans complete

Plans:
- [x] 120-01-PLAN.md -- Prisma schema + test scaffolds
- [x] 120-02-PLAN.md -- Implementation: controller, service, DTOs, module, RTK API

---

### Phase 121: Template Library UI

**Goal:** Users can manage cover letter templates through a full UI

**Depends on:** Phase 120

**Requirements:** CL-01, CL-02, CL-03, CL-04, CL-06

**Success Criteria** (what must be TRUE):
1. User can create a new cover letter template via form with title, category dropdown, and structured content sections
2. User can view a paginated list of all their templates with title, category badge, and last modified date
3. User can edit any field of an existing template including all content sections and category
4. User can delete a template with confirmation dialog that warns about linked applications
5. User can filter template list by category (Technical, Management, Creative)

**Plans:** 4/4 plans complete

Plans:
- [x] 121-00-PLAN.md -- Test scaffolds for TemplateTable, TemplateFormDialog, DeleteTemplateDialog, CoverLetterTemplateListPage
- [x] 121-01-PLAN.md -- CategoryChip + TemplateContentEditor (foundation components)
- [x] 121-02-PLAN.md -- TemplateTable + TemplateFormDialog (list view + create/edit form)
- [x] 121-03-PLAN.md -- DeleteTemplateDialog + CoverLetterTemplateListPage + route registration

---

### Phase 122: Application Integration

**Goal:** Cover letters are linkable to job applications

**Depends on:** Phase 121

**Requirements:** APP-02, APP-03, APP-04

**Success Criteria** (what must be TRUE):
1. User can select a cover letter template from a dropdown when creating a new application
2. User can view which cover letter template is linked to an application from the application detail view
3. User can swap the linked cover letter template when editing an existing application
4. User can remove/unlink a cover letter from an application with confirmation

**Plans:** 2/2 plans complete

Plans:
- [x] 122-01-PLAN.md -- Backend DTOs, service validation, client types, zod schema
- [x] 122-02-PLAN.md -- Frontend: ApplicationForm selector + ApplicationList column

---

### Phase 123: Clone Feature

**Goal:** Users can duplicate templates as starting points for new ones

**Depends on:** Phase 122

**Requirements:** CL-05

**Success Criteria** (what must be TRUE):
1. User can clone/duplicate an existing cover letter template with a single click from the template list
2. Cloned template opens immediately in edit mode with "(Copy)" suffix in title
3. User can manage template categories (reassign category after clone)

**Plans:** 1/1 plans complete

---

### Phase 124: Personalization Engine

**Goal:** Cover letter content supports dynamic placeholders

**Depends on:** Phase 123

**Requirements:** PER-01, PER-02, PER-03

**Success Criteria** (what must be TRUE):
1. Cover letter content supports {{company}} placeholder that substitutes with application company name
2. Cover letter content supports {{jobTitle}} placeholder that substitutes with application job title
3. Cover letter content supports {{hiringManager}} placeholder that substitutes with hiring manager name (falls back to "Hiring Manager" if blank)
4. Variable substitution utility is reusable and handles missing values gracefully

**Plans:** 1/1 plans complete

Plans:
- [x] 124-01-PLAN.md -- Personalization engine: substitutePlaceholders utility, PersonalizationValues type, hiringManager field

---

### Phase 125: Preview

**Goal:** Users can preview personalized cover letters before generating PDFs

**Depends on:** Phase 124

**Requirements:** PER-04, PER-05

**Success Criteria** (what must be TRUE):
1. User sees a live preview modal displaying the cover letter with all placeholders substituted with actual values
2. Preview shows unsubstituted placeholders in red/highlighted styling when values are missing
3. System blocks PDF generation and shows validation error if any placeholder remains unfilled
4. User can close preview and return to editing

**Plans:** 1/1 plans complete

Plans:
- [x] 125-01-PLAN.md -- Cover letter preview: detectUnfilledPlaceholders utility, CoverLetterPreviewModal, ApplicationList integration

---

### Phase 126: PDF Generation

**Goal:** Users can download cover letters as professionally formatted, ATS-friendly PDFs

**Depends on:** Phase 125

**Requirements:** PDF-01, PDF-02, PDF-03

**Success Criteria** (what must be TRUE):
1. User can trigger PDF download with a single click from preview or application detail view
2. Cover letter PDF uses identical font family and theme color as the paired resume template
3. Generated PDF is ATS-friendly with plain text structure and no complex layouts

**Plans:** 1/1 plans complete

Plans:
- [x] 126-01-PLAN.md -- PDF generation: CoverLetterPDF component, download utility, modal button integration

---

### Phase 127: Template Registration Refactor

**Goal:** Refactor resume template registration system to reduce friction when adding new templates. Currently requires editing 5+ files per new template. Target: single-point-of-registration with co-located metadata per template folder.

**Depends on:** None (runs parallel to v4.4)

**Requirements:** None (internal refactor, no user-facing requirements)

**Success Criteria** (what must be TRUE):
1. Each resume template has its own folder with co-located definition.ts
2. TemplatePreview uses dynamic lookup from templateDefinitions (no hardcoded switch)
3. TemplateGallery renders from templateDefinitions array (no hardcoded TEMPLATES array)
4. Adding a new template requires only: folder + definition.ts + components + one registry import
5. All 6 existing templates migrated to new structure

**Plans:** 8/8 plans executed

Plans:
- [x] 127-01-PLAN.md -- Wave 0: Foundation (templateProps.ts, TemplatePreview refactor, test updates)
- [x] 127-02-PLAN.md -- Wave 1: Classic template migration
- [x] 127-03-PLAN.md -- Wave 2: Modern template migration
- [x] 127-04-PLAN.md -- Wave 3: Minimal template migration
- [x] 127-05-PLAN.md -- Wave 4: TwoColumn template migration
- [x] 127-06-PLAN.md -- Wave 5: Executive template migration
- [x] 127-07-PLAN.md -- Wave 6: Bold template migration
- [x] 127-08-PLAN.md -- Wave 7: Cleanup (delete old flat files)

---

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 120. Data Model & Backend CRUD | 2/2 | Complete    | 2026-03-22 |
| 121. Template Library UI | 4/4 | Complete    | 2026-03-22 |
| 122. Application Integration | 2/2 | Complete    | 2026-03-22 |
| 123. Clone Feature | 1/1 | Complete    | 2026-03-22 |
| 124. Personalization Engine | 1/1 | Complete    | 2026-03-22 |
| 125. Preview | 1/1 | Complete   | 2026-03-22 |
| 126. PDF Generation | 1/1 | Complete   | 2026-03-22 |
| 127. Template Registration Refactor | 8/8 | Complete    | 2026-03-22 |
| 128. Cover Letter Integration Into Build Resume Flow | 3/3 | Complete | 2026-03-22 |
| 129. AI Assistance for Cover Letters | 2/2 | Complete | 2026-03-23 |
| 130. Cover Letter Formatting, Styling, and Contents | 0/2 | In Progress | 2026-03-23 |

### Phase 128: cover letter integration into build resume flow

**Goal:** Integrate cover letter creation into BuildResumeWorkflow as a new optional step (checkbox to skip). Improve authoring guidance with job-linked keyword prompts. Block structure (salutation/opening/body[]/closing/signature) remains.
**Requirements**: BRW-01, BRW-02, BRW-03
**Depends on:** Phase 127
**Plans:** 3/3 plans complete

Plans:
- [x] 128-01 - Builder workflow foundation and cover-letter draft plumbing
- [x] 128-02 - Shared cover-letter editor and preview primitives
- [x] 128-03 - Final CoverLetterStep integration, guidance, preview, and save flow

### Phase 129: ai assistance for cover letters

**Goal:** AI-powered "Help me start" (job description analysis -> keyword suggestions) and "Write a draft" (fills block structure from template + job context). User-initiated, not auto-generated.
**Requirements**: CL-08
**Depends on:** Phase 128
**Plans:** 2/2 plans complete

Plans:
- [x] 129-01-PLAN.md -- Backend: CoverLetterAiController + CoverLetterAiService + DTOs + module wiring
- [x] 129-02-PLAN.md -- Frontend: AiCoverLetterAssistDialog + coverLetterAi transport + CoverLetterStep integration

### Phase 130: cover letter formatting and styling and contents

**Goal:** Fix cover letter formatting, styling, and content issues: PDF header format with bullet-separated contact parts on separate lines, AI fallback content cleaning, independent font selection for cover letters, and preview-to-PDF fidelity.
**Requirements**: None (bug fixes and enhancements to existing functionality)
**Depends on:** Phase 129
**Plans:** 2/2 plans complete

Plans:
- [x] 130-01-PLAN.md -- Wave 1: Backend AI fallback fix, CoverLetterPDF contactParts refactor, fontFamily type addition
- [x] 130-02-PLAN.md -- Wave 2: Font selector UI in CoverLetterStep, preview fidelity

---

*Created: 2026-03-21*
*Milestone: v4.4 Cover Letter Templates*
