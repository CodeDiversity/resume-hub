# Phase 123: Clone Feature - Research

**Researched:** 2026-03-22
**Domain:** Clone/duplicate cover letter template via backend endpoint + frontend mutation + dialog reuse
**Confidence:** HIGH

## Summary

Phase 123 implements CL-05: cloning/duplicating cover letter templates. The feature adds a `ContentCopy` icon button to the `TemplateTable` Actions column that triggers `POST /cover-letter-templates/:id/clone`. The backend service creates a duplicate with `"{original name} (Copy)"` title and the same category/content. The `TemplateFormDialog` opens in edit mode immediately after clone with all fields pre-filled from the original. The clone is saved only when the user clicks Save, allowing category/content edits before finalizing. This is a thin wrapper over the existing `create` + `findOne` service methods.

**Primary recommendation:** Add `clone()` to `CoverLetterTemplatesService` using `prisma.coverLetterTemplate.create()` with data fetched via `findOne()`. Add `POST :id/clone` to the controller. Add RTK Query `cloneCoverLetterTemplate` mutation. Add `ContentCopy` IconButton to TemplateTable Actions column.

## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Clone icon button in TemplateTable Actions column (`ContentCopy` icon from @mui/icons-material), inline with Edit and Delete
- **D-02:** Dedicated `POST /cover-letter-templates/:id/clone` endpoint; server handles duplication server-side
- **D-03:** Clone triggers `TemplateFormDialog` to open immediately in edit mode; title pre-filled as `"{original name} (Copy)"`; all content pre-filled from original; user edits then saves
- **D-04:** Category is editable in the same clone dialog (no separate step); TemplateFormDialog already has category field pre-filled from original
- **D-05:** Title format: `"{original name} (Copy)"`; consistent with Phase 120 D-06 (template names not unique per user)

### Claude's Discretion
None -- all decisions locked.

### Deferred Ideas (OUT OF SCOPE)
None.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CL-05 | User can clone/duplicate an existing cover letter template as a starting point for a new one | Backend `clone()` method creates new record with same content; frontend `ContentCopy` button triggers mutation; dialog pre-fills and opens in edit mode |

## Standard Stack

No new libraries. All dependencies already present:

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @mui/icons-material | existing | ContentCopy icon | D-01 locked |
| RTK Query | existing | `cloneCoverLetterTemplate` mutation | Follows existing coverLetterTemplatesApi pattern |
| NestJS | existing | `POST /cover-letter-templates/:id/clone` controller endpoint | Follows existing controller pattern |
| Prisma | existing | `coverLetterTemplate.create()` | Existing ORM |

**Installation:** No new packages required.

## Architecture Patterns

### Recommended Project Structure

No new files beyond the existing structure:

```
server/src/cover-letter-templates/
├── cover-letter-templates.controller.ts   # Add POST :id/clone
├── cover-letter-templates.service.ts       # Add clone() method
└── __tests__/
    └── cover-letter-templates.service.spec.ts  # Add clone tests

client/src/features/coverLetters/
├── components/
│   └── TemplateTable.tsx                  # Add ContentCopy IconButton
├── coverLetterTemplatesApi.ts             # Add clone mutation
└── __tests__/
    └── coverLetterTemplatesApi.test.ts    # Add clone tests
```

### Pattern 1: Clone Endpoint on Existing Resource

**What:** `POST /cover-letter-templates/:id/clone` that fetches the source template and creates a new one with `name = "{original} (Copy)"`.

**When to use:** When duplicating a resource server-side avoids sending full JSON to client and back.

**Backend controller (add to existing):**
```typescript
// Source: Based on existing CoverLetterTemplatesController pattern
@Post(':id/clone')
@HttpCode(HttpStatus.CREATED)
async clone(@Request() req: any, @Param('id') id: string) {
  return this.service.clone(id, req.user.id);
}
```

**Backend service (add to existing):**
```typescript
// Source: Based on existing CoverLetterTemplatesService
async clone(id: string, userId: string) {
  const existing = await this.prisma.coverLetterTemplate.findFirst({
    where: { id, userId },
  });
  if (!existing) return null;
  return this.prisma.coverLetterTemplate.create({
    data: {
      name: `${existing.name} (Copy)`,
      category: existing.category,
      content: existing.content as any,
      userId,
    },
  });
}
```

### Pattern 2: RTK Query Clone Mutation

**What:** Add `cloneCoverLetterTemplate` mutation that calls `POST /cover-letter-templates/:id/clone`, invalidates `'CoverLetterTemplate'` list tag, returns the new template.

**When to use:** When a mutation creates a new entity that should appear in the list without a manual refetch.

**API extension (add to existing coverLetterTemplatesApi):**
```typescript
// Source: Based on existing createCoverLetterTemplateMutation pattern
cloneCoverLetterTemplate: builder.mutation<CoverLetterTemplate, string>({
  query: (id) => ({
    url: `/cover-letter-templates/${id}/clone`,
    method: 'POST',
  }),
  invalidatesTags: ['CoverLetterTemplate'],
}),
```

### Pattern 3: Clone Button in Table Actions

**What:** `ContentCopy` IconButton added to the Actions TableCell, between Edit and Delete.

**When to use:** When row-level actions need a clone/duplicate trigger alongside edit/delete.

**TemplateTable.tsx addition:**
```typescript
// Source: Based on existing EditIcon/DeleteIcon pattern in TemplateTable
import ContentCopy from '@mui/icons-material/ContentCopy';

// In Actions TableCell:
<IconButton
  onClick={() => onClone(template)}
  size="small"
  title="Duplicate"
>
  <ContentCopy />
</IconButton>
```

### Pattern 4: TemplateFormDialog Reuse for Clone

**What:** The existing `TemplateFormDialog` is opened in edit mode with `editingTemplate=clonedTemplate`. The form pre-fills name, category, and content from the cloned template. On Save, it calls `createTemplate` (not `updateTemplate`).

**When to use:** When clone requires immediate editing before saving but the form UX should be identical to create/edit.

**Important distinction:** `TemplateFormDialog` detects `editingTemplate` to switch between create and update. For clone, pass the newly cloned template as `editingTemplate` so the form pre-fills correctly, but the Save button must call `createTemplate` (not `updateTemplate`). This requires either:
- A `mode: 'clone'` prop that forces `createTemplate` even when `editingTemplate` is set, OR
- A separate `cloningTemplate` prop that pre-fills but uses create semantics

**Implementation approach (per D-03):** After clone mutation returns the new template, pass it as `editingTemplate` and set a local `isCloning` flag that forces `createTemplate` on submit.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Duplicating JSON content | Copy content field client-side and send back in create body | Server-side clone: `prisma.coverLetterTemplate.create()` with content fetched from `findOne()` | Avoids race conditions, extra round-trip, potential data drift |
| Clone confirmation dialog | Build intermediate CloneConfirmationDialog | Clone directly into TemplateFormDialog in edit mode | Per D-03: no intermediate dialog needed; UI-SPEC Section 7 explicitly states CloneConfirmationDialog is not used |

**Key insight:** The clone operation is idempotent-ish -- the server creates a new record with the same content. No client-side content copying needed.

## Common Pitfalls

### Pitfall 1: Clone Save Uses Update Instead of Create
**What goes wrong:** If `TemplateFormDialog` is opened with `editingTemplate=clonedTemplate`, the Save button will call `updateTemplate` instead of `createTemplate`, causing either a duplicate key error or wrong behavior.
**Why it happens:** The dialog uses `if (editingTemplate)` to branch between create/update.
**How to avoid:** Add explicit `isCloning?: boolean` prop to `TemplateFormDialog` that forces the create path even when `editingTemplate` is set. When the clone mutation returns, set `isCloning=true` and pass the returned template as `editingTemplate` for pre-fill only.
**Warning signs:** `updateTemplate` being called with a brand new template ID that was just returned from clone.

### Pitfall 2: Clone Button Not Aligned with Edit/Delete
**What goes wrong:** Clone button placed at wrong position in Actions column.
**Why it happens:** D-01 specifies inline with Edit and Delete buttons but doesn't specify order.
**How to avoid:** Place between Edit and Delete (Edit - Clone - Delete). This is the natural reading order for common actions.
**Warning signs:** User confusion testing if clone button doesn't appear where expected.

### Pitfall 3: Tag Invalidation Missing for List Refresh
**What goes wrong:** After clone, the template list does not refresh showing the new clone.
**Why it happens:** `cloneCoverLetterTemplate` mutation may not invalidate the `'CoverLetterTemplate'` tag.
**How to avoid:** Add `invalidatesTags: ['CoverLetterTemplate']` to the clone mutation (same as create/delete). The list query uses `providesTags` with individual IDs, so invalidating the list tag `'CoverLetterTemplate'` triggers a refetch.
**Warning signs:** Manual page refresh needed to see cloned template in list.

## Code Examples

### Clone Flow (Full)

**Step 1: TemplateTable.tsx -- Add Clone button**
```typescript
// Source: TemplateTable.tsx existing pattern
import ContentCopy from '@mui/icons-material/ContentCopy';

interface TemplateTableProps {
  onEdit: (template: CoverLetterTemplate) => void;
  onDelete: (template: CoverLetterTemplate) => void;
  onClone: (template: CoverLetterTemplate) => void; // ADD
}

// In TableCell Actions:
<IconButton onClick={() => onClone(template)} size="small" title="Duplicate">
  <ContentCopy />
</IconButton>
<IconButton onClick={() => onEdit(template)} size="small" title="Edit">
  <EditIcon />
</IconButton>
<IconButton onClick={() => onDelete(template)} size="small" title="Delete">
  <DeleteIcon />
</IconButton>
```

**Step 2: coverLetterTemplatesApi.ts -- Add clone mutation**
```typescript
// Source: Based on existing createCoverLetterTemplateMutation
cloneCoverLetterTemplate: builder.mutation<CoverLetterTemplate, string>({
  query: (id) => ({
    url: `/cover-letter-templates/${id}/clone`,
    method: 'POST',
  }),
  invalidatesTags: ['CoverLetterTemplate'],
}),

// Export hook:
useCloneCoverLetterTemplateMutation,
```

**Step 3: Controller -- Add clone endpoint**
```typescript
// Source: Existing controller pattern
@Post(':id/clone')
@HttpCode(HttpStatus.CREATED)
async clone(@Request() req: any, @Param('id') id: string) {
  return this.service.clone(id, req.user.id);
}
```

**Step 4: Service -- Add clone method**
```typescript
// Source: Existing service pattern
async clone(id: string, userId: string) {
  const existing = await this.prisma.coverLetterTemplate.findFirst({
    where: { id, userId },
  });
  if (!existing) return null;
  return this.prisma.coverLetterTemplate.create({
    data: {
      name: `${existing.name} (Copy)`,
      category: existing.category,
      content: existing.content as any,
      userId,
    },
  });
}
```

**Step 5: TemplateFormDialog -- Add isCloning prop**
```typescript
// Source: Existing TemplateFormDialog
interface TemplateFormDialogProps {
  open: boolean;
  onClose: () => void;
  editingTemplate?: CoverLetterTemplate | null;
  isCloning?: boolean; // ADD
}

// In onSubmit:
const onSubmit = async (data: TemplateFormData) => {
  try {
    if (editingTemplate && !isCloning) {
      await updateTemplate({ id: editingTemplate.id, data }).unwrap();
      dispatch(showSnackbar({ message: 'Template updated', severity: 'success' }));
    } else {
      await createTemplate(data).unwrap();
      dispatch(showSnackbar({ message: 'Template created', severity: 'success' }));
    }
    onClose();
  } catch {
    dispatch(showSnackbar({ message: 'Failed to save template', severity: 'error' }));
  }
};
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| No clone feature | Dedicated clone endpoint with dialog reuse | Phase 123 | Users can duplicate templates without manual copy-paste |

**No deprecated patterns.** This is a greenfield feature with no prior art in this codebase.

## Open Questions

1. **Should clone be atomic with the dialog open?**
   - What we know: D-03 says "Clone triggers TemplateFormDialog to open immediately in edit mode". The clone creates a DB record first, then dialog opens with that record pre-filled. If user cancels, the clone record exists orphaned.
   - What's unclear: Should a cancelled clone auto-delete the created record? Or is an empty clone acceptable?
   - Recommendation: Accept orphaned clones. Users can delete if unwanted. Simpler UX.

2. **Should the list scroll to the cloned template after save?**
   - What we know: List sorted by updatedAt descending, clone will appear at top.
   - What's unclear: Is auto-scroll needed?
   - Recommendation: Not needed for v1. The new clone at top of list is sufficient.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (client), Jest (server) |
| Config file | `vitest.config.ts` (client), `jest.config.js` or `package.json` (server) |
| Quick run command | `npm test -- --run client/src/features/coverLetters/__tests__/coverLetterTemplatesApi.test.ts` |
| Full suite command | `npm test -- --run` (client) / `npm test` (server) |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CL-05 | Clone button appears in Actions column | unit | `npx vitest run TemplateTable.tsx --testNamePattern="clone"` | yes |
| CL-05 | Clone mutation calls POST /:id/clone | unit | `npx vitest run coverLetterTemplatesApi.test.ts --testNamePattern="clone"` | yes |
| CL-05 | Clone service creates new record with (Copy) suffix | unit | `npx vitest run cover-letter-templates.service.spec.ts --testNamePattern="clone"` | yes |
| CL-05 | Clone dialog pre-fills name, category, content | unit | `npx vitest run TemplateFormDialog --testNamePattern="clone"` | no |
| CL-05 | Clone saves as new template (not update) | unit | `npx vitest run TemplateFormDialog --testNamePattern="clone save"` | no |

### Sampling Rate
- **Per task commit:** Run affected test files only
- **Per wave merge:** Full client + server test suite
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/features/coverLetters/components/__tests__/TemplateTable.test.tsx` -- Clone button render test
- [ ] `client/src/features/coverLetters/components/__tests__/TemplateFormDialog.test.tsx` -- Clone mode pre-fill and save-as-create test
- [ ] `server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts` -- Add clone describe block with it.todo cases

*(If no gaps: "Existing test infrastructure covers all phase requirements")*

## Sources

### Primary (HIGH confidence)
- `server/src/cover-letter-templates/cover-letter-templates.controller.ts` -- Existing CRUD endpoint pattern
- `server/src/cover-letter-templates/cover-letter-templates.service.ts` -- Existing service with create/findOne pattern
- `client/src/features/coverLetters/coverLetterTemplatesApi.ts` -- Existing RTK Query API pattern
- `client/src/features/coverLetters/components/TemplateTable.tsx` -- Existing table with Edit/Delete actions
- `client/src/features/coverLetters/components/TemplateFormDialog.tsx` -- Existing dialog with create/edit reuse
- `server/prisma/schema.prisma` -- CoverLetterTemplate model definition (id, name, category, content Json, userId)
- `.planning/phases/123-clone-feature/123-CONTEXT.md` -- All 5 implementation decisions (D-01 through D-05)
- `.planning/phases/123-clone-feature/123-UI-SPEC.md` -- Detailed UI contract including CloneConfirmationDialog not used (Section 7)

### Secondary (MEDIUM confidence)
- `.planning/phases/121-template-library-ui/121-UI-SPEC.md` -- Pre-populated design tokens, spacing, typography (Phase 121)

### Tertiary (LOW confidence)
None -- all findings verified against actual codebase.

## Metadata

**Confidence breakdown:**
- Standard Stack: HIGH -- no new packages; all existing patterns
- Architecture: HIGH -- simple create-from-existing pattern; dialog reuse already designed
- Pitfalls: HIGH -- main pitfall (update vs create) clearly identified with mitigation

**Research date:** 2026-03-22
**Valid until:** 2026-04-22 (stable feature pattern, no fast-moving dependencies)
