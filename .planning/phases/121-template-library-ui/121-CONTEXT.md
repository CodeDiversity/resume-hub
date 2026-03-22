# Phase 121: Template Library UI - Context

**Gathered:** 2026-03-22
**Status:** Ready for planning

<domain>
## Phase Boundary

Users can manage cover letter templates through a full UI — create via form with title, category and structured content sections; view paginated list with category filter; edit existing templates; delete with confirmation dialog warning about linked applications.

</domain>

<decisions>
## Implementation Decisions

### Form Pattern
- **D-01:** TemplateFormDialog (MUI Dialog) for create and edit — not a full page
- **D-02:** Content sections: salutation, opening, body[], closing, signature as multiline TextFields
- **D-03:** Body array: add/remove string item sections within dialog

### Post-Action Behavior
- **D-04:** Close dialog on successful create/edit, show success toast

### Delete Confirmation
- **D-05:** Warning text mentions linked applications will be unlinked — no application count check needed

### Category Filter
- **D-06:** Filter tabs: All, Technical, Management, Creative — UI-SPEC defaults

### List View
- **D-07:** Template table with columns: Name, Category (Chip), Last Modified, Actions (Edit/Delete icons)
- **D-08:** Sorted by updatedAt descending (newest first)

### Navigation
- **D-09:** New route: /cover-letter-templates or nested under existing path

### Loading & Error States
- **D-10:** Loading skeleton during data fetch (UI-SPEC)
- **D-11:** Error state: "Failed to load templates. Please refresh the page or try again later."

### Empty State
- **D-12:** Heading: "No templates yet" with body copy: "Create your first cover letter template to speed up job applications..."

### Claude's Discretion
- Exact route path and nesting structure
- Skeleton loading animation specifics
- Error recovery retry behavior
- Form field validation rules and error messages

</decisions>

<canonical_refs>
## Canonical References

### UI Design Contract
- `.planning/phases/121-template-library-ui/121-UI-SPEC.md` — Visual and interaction contracts (copywriting, color, typography, spacing, component inventory)

### Backend Contract
- `.planning/phases/120-data-model-backend-crud/120-CONTEXT.md` — Data model structure, content schema, category decisions
- `.planning/phases/120-data-model-backend-crud/120-VERIFICATION.md` — All CRUD endpoints verified

### Requirements
- `.planning/REQUIREMENTS.md` — CL-01, CL-02, CL-03, CL-04, CL-06 requirements

### RTK Query API (already implemented)
- `client/src/features/coverLetters/coverLetterTemplatesApi.ts` — CRUD hooks ready to use
- `client/src/features/coverLetters/types/coverLetter.d.ts` — TypeScript types

### Existing Patterns
- `client/src/features/bullets/components/BulletLibrary.tsx` — Similar list UI with filter + CRUD dialog pattern
- `client/src/features/bullets/components/BulletTemplateForm.tsx` — Form field patterns with MUI

</canonical_refs>

<codebase_context>
## Existing Code Insights

### Reusable Assets
- `coverLetterTemplatesApi.ts`: All RTK Query hooks already exported (useGetCoverLetterTemplatesQuery, useCreateCoverLetterTemplateMutation, etc.)
- `CoverLetterTemplate` type already defined with `content: CoverLetterContent` structure
- MUI Dialog, TextField, Select, Chip, Table, TableRow, TableCell, IconButton all available

### Established Patterns
- Form dialogs use MUI Dialog with maxWidth="md", fullWidth
- Delete confirmations use maxWidth="xs" dialog with color="error" title
- List pages use Table with hover states and sorted data
- Filter UI uses MUI Tabs or Chip groups
- Toast notifications for success feedback

### Integration Points
- New page component at /cover-letter-templates route
- RTK Query hooks imported from coverLetterTemplatesApi
- Types imported from coverLetters/types/coverLetter.d.ts

</codebase_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---
*Phase: 121-template-library-ui*
*Context gathered: 2026-03-22*
