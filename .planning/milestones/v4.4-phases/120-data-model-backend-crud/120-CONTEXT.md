# Phase 120: Data Model & Backend CRUD - Context

**Gathered:** 2026-03-21
**Status:** Ready for planning

<domain>
## Phase Boundary

Prisma schema, NestJS CRUD, and RTK Query API for cover letter templates. No UI in this phase. Subsequent phases handle Template Library UI (121), Application Integration (122), Personalization (124), Preview (125), and PDF Generation (126).

</domain>

<decisions>
## Implementation Decisions

### Data Model Structure
- **D-01:** CoverLetterTemplate model with id, userId, name, category, content (JSON), createdAt, updatedAt
- **D-02:** Application model extends with optional coverLetterId field (mirrors resumeId pattern)
- **D-03:** Content uses structured blocks: salutation, opening, body[], closing, signature

### Category
- **D-04:** Category is an open string field (not strict enum) — "Technical", "Management", "Creative", etc.

### Content Schema
- **D-05:** JSON content validated to have: salutation (string), opening (string), body (string array), closing (string), signature (string)

### Template Naming
- **D-06:** Template names are NOT unique per user — user can have multiple templates with same name

### API Design
- **D-07:** Endpoint path: `/cover-letter-templates`
- **D-08:** Standard CRUD: POST, GET, PATCH, DELETE with userId scoped to authenticated user

</decisions>

<canonical_refs>
## Canonical References

### Architecture
- `.planning/research/ARCHITECTURE.md` — Cover letter data model, Application linking, structured content blocks
- `.planning/research/SUMMARY.md` — Phase 120 scope, no new npm packages required
- `.planning/REQUIREMENTS.md` — CL-01, CL-02, CL-03, CL-04, CL-06, APP-01 requirements

### Backend Patterns
- `server/src/jobs/jobs.controller.ts` — NestJS controller CRUD pattern
- `server/src/jobs/jobs.service.ts` — Service layer pattern with Prisma
- `server/prisma/schema.prisma` — Prisma schema conventions, relation patterns

### Frontend Patterns (for later phases)
- `client/src/features/resumes/components/build-resume/TemplateGallery.tsx` — Template picker UI pattern

</canonical_refs>

<codebase_context>
## Existing Code Insights

### Reusable Assets
- PrismaService, NestJS controller/service patterns already established
- RTK Query tag-based cache invalidation pattern in existing APIs

### Established Patterns
- Jobs, Resumes, Bullets services follow same CRUD structure
- UserId always extracted from Request() in controllers
- Optional relation on Application (resumeId is String?)

### Integration Points
- New CoverLetterTemplate model added to schema
- Application model modified to add coverLetterId
- New controller/service registered in module

</codebase_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---
*Phase: 120-data-model-backend-crud*
*Context gathered: 2026-03-21*
