# Phase 121: Template Library UI - Research

**Researched:** 2026-03-22
**Domain:** React UI with MUI, RTK Query, React Router
**Confidence:** HIGH

## Summary

Phase 121 implements a full UI for managing cover letter templates (CRUD). The backend (Phase 120) is complete with all CRUD endpoints, RTK Query API hooks, and TypeScript types already in place. The UI must wire into these existing hooks, use MUI Dialog for create/edit forms, MUI Tabs for category filtering, and a Table for the list view. The design system is MUI-based with a defined color palette and typography scale from the UI-SPEC.

**Primary recommendation:** Follow the established BulletLibrary pattern (list with filter + dialog form) but adapt to a Table layout per UI-SPEC, with category filter Tabs instead of tag checkboxes, and a TemplateFormDialog for create/edit.

## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** TemplateFormDialog (MUI Dialog) for create and edit — not a full page
- **D-02:** Content sections: salutation, opening, body[], closing, signature as multiline TextFields
- **D-03:** Body array: add/remove string item sections within dialog
- **D-04:** Close dialog on successful create/edit, show success toast
- **D-05:** Warning text mentions linked applications will be unlinked — no application count check needed
- **D-06:** Filter tabs: All, Technical, Management, Creative — UI-SPEC defaults
- **D-07:** Template table with columns: Name, Category (Chip), Last Modified, Actions (Edit/Delete icons)
- **D-08:** Sorted by updatedAt descending (newest first)
- **D-09:** New route: /cover-letter-templates or nested under existing path
- **D-10:** Loading skeleton during data fetch (UI-SPEC)
- **D-11:** Error state: "Failed to load templates. Please refresh the page or try again later."
- **D-12:** Empty state heading: "No templates yet" with body copy: "Create your first cover letter template to speed up job applications..."

### Claude's Discretion
- Exact route path and nesting structure
- Skeleton loading animation specifics
- Error recovery retry behavior
- Form field validation rules and error messages

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CL-01 | User can create a cover letter template with title, content (structured sections), and category | TemplateFormDialog with name, category Select, and content sections (salutation, opening, body[], closing, signature); useCreateCoverLetterTemplateMutation hook |
| CL-02 | User can view a list of all their cover letter templates | TemplateTable with columns Name, Category Chip, Last Modified, Actions; useGetCoverLetterTemplatesQuery hook; sorted by updatedAt descending |
| CL-03 | User can edit an existing cover letter template | TemplateFormDialog pre-populated with existing template data; useUpdateCoverLetterTemplateMutation hook |
| CL-04 | User can delete a cover letter template | DeleteTemplateDialog with confirmation; useDeleteCoverLetterTemplateMutation hook |
| CL-06 | Cover letter templates support categories: Technical, Management, Creative | Category filter Tabs (All, Technical, Management, Creative); CategoryChip component; category Select in form |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | existing | UI framework | Already in use |
| MUI (@mui/material, @mui/icons-material) | existing | Component library, icons | Already established |
| React Router v6 | existing | Client-side routing | Already in routes.tsx |
| RTK Query (@reduxjs/toolkit/query/react) | existing | Server state | coverLetterTemplatesApi already configured in store.ts |
| react-hook-form | existing | Form state management | Used in BulletForm pattern |
| zod | existing | Schema validation | Used with @hookform/resolvers/zod |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Vitest | existing | Test runner | Unit tests for components |
| jsdom | existing | Test environment | Component rendering tests |

**No additional npm installs required.** All dependencies are already in the project.

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/coverLetters/
├── components/
│   ├── CoverLetterTemplateListPage.tsx   # Page container with route
│   ├── TemplateTable.tsx                 # Table view (Name, Category, Last Modified, Actions)
│   ├── TemplateFormDialog.tsx             # Create/Edit MUI Dialog
│   ├── TemplateContentEditor.tsx          # Content sections (salutation, opening, body[], closing, signature)
│   ├── DeleteTemplateDialog.tsx           # Delete confirmation
│   ├── CategoryChip.tsx                   # MUI Chip for category display
│   └── __tests__/
│       ├── TemplateTable.test.tsx
│       ├── TemplateFormDialog.test.tsx
│       └── DeleteTemplateDialog.test.tsx
├── hooks/
│   └── useTemplateFilters.ts              # Filter state logic (optional)
└── CoverLetterTemplatesPage.tsx           # Route-level component
```

### Pattern 1: RTK Query + MUI Dialog CRUD
**What:** List page that opens a Dialog form for create/edit operations
**When to use:** All cover letter template operations
**Example:**
```typescript
// TemplateFormDialog.tsx pattern
const [createTemplate] = useCreateCoverLetterTemplateMutation();
const [updateTemplate] = useUpdateCoverLetterTemplateMutation();
const dispatch = useAppDispatch();

const handleSubmit = async (data: CreateCoverLetterTemplateDto) => {
  try {
    if (editingTemplate) {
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

### Pattern 2: Category Filter Tabs
**What:** MUI Tabs for filtering list by category
**When to use:** Template list filtering
**Example:**
```typescript
// From UI-SPEC: Filter tabs (All, Technical, Management, Creative)
const [tabValue, setTabValue] = useState('All');
const categories = ['All', 'Technical', 'Management', 'Creative'];
// Filter: tabValue === 'All' ? templates : templates.filter(t => t.category === tabValue)
```

### Pattern 3: Delete Confirmation Dialog
**What:** maxWidth="xs" Dialog with error-colored title, template name interpolated
**When to use:** Delete template confirmation
**Source:** BulletLibrary.tsx lines 378-399 (similar pattern), UI-SPEC D-05

### Pattern 4: Table with Actions Column
**What:** MUI Table with Name, Category (Chip), Last Modified columns plus Edit/Delete IconButtons
**When to use:** Template list display
**Source:** UI-SPEC D-07, D-08

### Pattern 5: Loading Skeleton
**What:** Skeleton components during data fetch
**When to use:** Table loading state
**Source:** BulletLibrary.tsx lines 289-331 (card skeleton pattern adapted to table rows)

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Server state management | Custom fetch with useState | RTK Query hooks (useGetCoverLetterTemplatesQuery, etc.) | Already configured with tag invalidation |
| Toast notifications | Custom toast component | showSnackbar from uiSlice | Already wired in store |
| Form state | Controlled inputs manually | react-hook-form with zod | Already in project |
| Category filtering | Custom filter logic | Derived state from templates list | Simple enough to inline |

**Key insight:** Phase 120 already built the entire backend API surface. Phase 121 is purely wiring existing hooks to UI components.

## Common Pitfalls

### Pitfall 1: Not Sorting by updatedAt Descending
**What goes wrong:** List shows oldest first instead of newest
**Why it happens:** Default API response order may be by createdAt or unordered
**How to avoid:** Sort in the component: `templates.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())`
**Warning signs:** Tests show wrong order

### Pitfall 2: Missing Category Filter Reset
**What goes wrong:** Category tab stays selected when returning to list after create
**Why it happens:** Filter state not reset on successful create
**How to avoid:** Reset tab to 'All' in handleSubmit success path

### Pitfall 3: Dialog Form Not Resetting on Re-open
**What goes wrong:** Form retains values from previous edit session
**Why it happens:** Form not reset when opening dialog for new template after editing
**How to avoid:** useEffect on `open` prop to reset form state (see BulletForm.tsx lines 134-160 pattern)

### Pitfall 4: Body Array Not Initialized Correctly
**What goes wrong:** Template save fails because body array is empty or undefined
**Why it happens:** Form field for body needs special handling (array of strings)
**How to avoid:** Initialize body with at least one empty string `''` in default values

### Pitfall 5: Skeleton Count Mismatch
**What goes wrong:** Loading skeletons shown but don't match actual content layout
**Why it happens:** Table has different columns than card grid
**How to avoid:** Match skeleton columns to table columns (Name, Category, Last Modified)

## Code Examples

### RTK Query Hooks (Already Available)
```typescript
// Source: client/src/features/coverLetters/coverLetterTemplatesApi.ts
import {
  useGetCoverLetterTemplatesQuery,
  useCreateCoverLetterTemplateMutation,
  useUpdateCoverLetterTemplateMutation,
  useDeleteCoverLetterTemplateMutation,
} from '@/features/coverLetters/coverLetterTemplatesApi';
```

### CoverLetterTemplate Type (Already Defined)
```typescript
// Source: client/src/features/coverLetters/types/coverLetter.d.ts
export interface CoverLetterContent {
  salutation: string;
  opening: string;
  body: string[];
  closing: string;
  signature: string;
}
export interface CoverLetterTemplate {
  id: string;
  name: string;
  userId: string;
  category: string;
  content: CoverLetterContent;
  createdAt: string;
  updatedAt: string;
}
```

### Snackbar Notification
```typescript
// Source: client/src/features/ui/uiSlice.ts
import { useAppDispatch } from '@/app/hooks';
import { showSnackbar } from '@/features/ui/uiSlice';
const dispatch = useAppDispatch();
dispatch(showSnackbar({ message: 'Template created', severity: 'success' }));
```

### MUI Table Row with Actions
```typescript
// Source: adapted from UI-SPEC D-07, D-08
<TableRow hover>
  <TableCell>{template.name}</TableCell>
  <TableCell>
    <Chip label={template.category} color="primary" size="small" variant="outlined" />
  </TableCell>
  <TableCell>{new Date(template.updatedAt).toLocaleDateString()}</TableCell>
  <TableCell>
    <IconButton onClick={() => handleEdit(template)}><EditIcon /></IconButton>
    <IconButton onClick={() => handleDeleteClick(template.id)}><DeleteIcon /></IconButton>
  </TableCell>
</TableRow>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Plain controlled inputs | react-hook-form + zod | v4.3 (BulletForm) | Consistent validation across forms |
| Custom toast | showSnackbar from uiSlice | pre-v4.3 | Unified UX for feedback |

**Deprecated/outdated:**
- None relevant to this phase

## Open Questions

1. **Route nesting under /applications?**
   - What we know: UI-SPEC says `/cover-letter-templates` or nested. No decision locked.
   - What's unclear: Should it be a standalone route or nested as `/applications/cover-letter-templates`?
   - Recommendation: Use `/cover-letter-templates` as a standalone route for simplicity.

2. **Form validation rules not specified**
   - What we know: Content sections are multiline TextFields with placeholder hints. D-03 says body is add/remove string items.
   - What's unclear: Are there min/max length validations? Is name required? Is category required?
   - Recommendation: Make name and category required. Apply reasonable length limits (name: 100 chars, sections: 2000 chars each, body items: 1000 chars each).

3. **What happens to body array when removing last item?**
   - What we know: UI-SPEC says body is an array of string sections. D-03 says add/remove string items.
   - What's unclear: Can body be empty? What is the minimum?
   - Recommendation: Keep minimum 1 body section. When user removes the last one, show an empty TextField rather than an empty array.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest |
| Config file | client/vitest.config.ts |
| Quick run command | `npm test -- --run` |
| Full suite command | `npm test -- --run --coverage` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CL-01 | Create template with name, category, content sections | unit | `vitest run src/features/coverLetters/components/__tests__/TemplateFormDialog.test.tsx` | NO - Wave 0 gap |
| CL-02 | View paginated list sorted by updatedAt | unit | `vitest run src/features/coverLetters/components/__tests__/TemplateTable.test.tsx` | NO - Wave 0 gap |
| CL-03 | Edit existing template pre-populates form | unit | `vitest run src/features/coverLetters/components/__tests__/TemplateFormDialog.test.tsx` | NO - Wave 0 gap |
| CL-04 | Delete with confirmation unlinks applications | unit | `vitest run src/features/coverLetters/components/__tests__/DeleteTemplateDialog.test.tsx` | NO - Wave 0 gap |
| CL-06 | Category filter tabs show correct results | unit | `vitest run src/features/coverLetters/components/__tests__/TemplateTable.test.tsx` | NO - Wave 0 gap |

### Sampling Rate
- **Per task commit:** `npm test -- --run src/features/coverLetters --reporter=dot`
- **Per wave merge:** `npm test -- --run --coverage src/features/coverLetters`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/features/coverLetters/components/__tests__/TemplateTable.test.tsx` — covers CL-02, CL-06
- [ ] `client/src/features/coverLetters/components/__tests__/TemplateFormDialog.test.tsx` — covers CL-01, CL-03
- [ ] `client/src/features/coverLetters/components/__tests__/DeleteTemplateDialog.test.tsx` — covers CL-04
- [ ] `client/src/features/coverLetters/components/__tests__/CoverLetterTemplateListPage.test.tsx` — integration test for route

## Sources

### Primary (HIGH confidence)
- `client/src/features/coverLetters/coverLetterTemplatesApi.ts` - RTK Query API hooks already exported
- `client/src/features/coverLetters/types/coverLetter.d.ts` - TypeScript types already defined
- `client/src/app/store.ts` - API already registered in Redux store
- `.planning/phases/120-data-model-backend-crud/120-VERIFICATION.md` - Backend fully verified
- `.planning/phases/121-template-library-ui/121-UI-SPEC.md` - UI design contract

### Secondary (MEDIUM confidence)
- `client/src/features/bullets/components/BulletLibrary.tsx` - CRUD dialog pattern
- `client/src/features/bullets/components/BulletForm.tsx` - Form dialog pattern with react-hook-form
- `client/src/routes.tsx` - Route registration pattern

### Tertiary (LOW confidence)
- None required

## Metadata

**Confidence breakdown:**
- Standard Stack: HIGH - all dependencies already in project
- Architecture: HIGH - established patterns from BulletLibrary
- Pitfalls: MEDIUM - potential issues identified from pattern analysis

**Research date:** 2026-03-22
**Valid until:** 2026-04-21 (30 days, stable MUI/RTK patterns)
