# Phase 123: Clone Feature - Context

**Gathered:** 2026-03-22
**Status:** Ready for planning

<domain>
## Phase Boundary

Users can duplicate/clone existing cover letter templates as starting points for new ones. This closes CL-05.

</domain>

<decisions>
## Implementation Decisions

### Clone Trigger
- **D-01:** Clone icon button in TemplateTable Actions column (ContentCopy icon from @mui/icons-material)
- Inline with existing Edit and Delete buttons
- Single click to trigger clone

### Backend Approach
- **D-02:** Dedicated `POST /cover-letter-templates/:id/clone` endpoint on the server
- Server handles duplication — transfers content server-side, no need to send full JSON to client and back
- Returns the newly created CoverLetterTemplate with new ID and "(Copy)" title

### Post-Clone UX
- **D-03:** Clone triggers TemplateFormDialog to open immediately in edit mode
- Title pre-filled as "{original name} (Copy)" — user can rename
- All content fields pre-filled from original template
- User edits any field, then saves
- Success toast: "Template cloned" or "Template created"

### Category Reassignment
- **D-04:** Category is editable in the same clone dialog (no separate edit step needed)
- TemplateFormDialog already has category field — pre-fill with original category, user can change before saving

### Naming Suffix
- **D-05:** Title format: "{original name} (Copy)"
- Consistent with Phase 120 D-06 (template names not unique per user — suffix disambiguates)

</decisions>

<canonical_refs>
## Canonical References

### Backend Contract
- `.planning/phases/120-data-model-backend-crud/120-CONTEXT.md` — Data model, content schema, naming (D-06: names not unique per user)
- `server/src/coverLetterTemplates/coverLetterTemplates.controller.ts` — Existing CRUD pattern to follow for clone endpoint
- `server/src/coverLetterTemplates/coverLetterTemplates.service.ts` — Service layer pattern

### Frontend Patterns
- `.planning/phases/121-template-library-ui/121-CONTEXT.md` — TemplateFormDialog pattern, toast notifications
- `.planning/phases/121-template-library-ui/121-UI-SPEC.md` — UI design contract, MUI components, spacing scale
- `client/src/features/coverLetters/components/TemplateTable.tsx` — Add clone button to Actions column here
- `client/src/features/coverLetters/components/TemplateFormDialog.tsx` — Reuse for clone/edit flow
- `client/src/features/coverLetters/coverLetterTemplatesApi.ts` — Add clone mutation endpoint

### Requirements
- `.planning/REQUIREMENTS.md` — CL-05: clone/duplicate requirement

</canonical_refs>

<codebase_context>
## Existing Code Insights

### Reusable Assets
- TemplateTable.tsx: Existing Actions column with Edit/Delete IconButtons — add ContentCopy here
- TemplateFormDialog.tsx: Already handles create and edit — reuse with isEdit=true, pre-filled data
- coverLetterTemplatesApi.ts: Add useCloneCoverLetterTemplateMutation hook
- ContentCopy icon: @mui/icons-material/ContentCopy

### Established Patterns
- RTK Query mutations return the created/updated entity (follow existing create pattern)
- Tag-based cache invalidation: clone should invalidate 'CoverLetterTemplate' list
- Toast notifications for success feedback (Phase 121 pattern)
- MUI IconButton for row actions (small size, title tooltip)

### Integration Points
- TemplateTable: Add clone button to TableCell Actions
- coverLetterTemplatesApi: Add clone mutation endpoint
- Backend controller: Add clone endpoint
- Backend service: Add clone method with Prisma create

</codebase_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---
*Phase: 123-clone-feature*
*Context gathered: 2026-03-22*
