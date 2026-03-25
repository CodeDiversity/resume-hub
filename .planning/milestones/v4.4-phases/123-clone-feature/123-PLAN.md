---
phase: 123
slug: clone-feature
wave: 0
depends_on: []
files_modified:
  - client/src/features/coverLetters/components/__tests__/TemplateTable.test.tsx
  - client/src/features/coverLetters/components/__tests__/TemplateFormDialog.test.tsx
  - server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts
autonomous: true
---

## Phase 123 - Clone Feature - Wave 0: Test Scaffolds

This wave adds `it.todo` clone test cases to existing test files. Tests remain unimplemented (todo) until the feature is built in Wave 1.

**Requirements:** CL-05

---

### Task 123-00-01

**Title:** Add clone test cases to TemplateTable.test.tsx

**Acceptance Criteria:**
- `client/src/features/coverLetters/components/__tests__/TemplateTable.test.tsx` contains `describe('clone')` block
- The block contains `it.todo('should render clone button in actions column')`
- The block contains `it.todo('should call onClone with template when clone button is clicked')`

**Action:**
Add the following `describe('clone')` block to the existing `TemplateTable.test.tsx` file after the existing describe block:

```typescript
  describe('clone', () => {
    it.todo('should render clone button in actions column');
    it.todo('should call onClone with template when clone button is clicked');
  });
```

**verify:**
<automated>npx vitest run TemplateTable.test.tsx --reporter=verbose 2>&1 | grep -E "clone|CL-05"</automated>

**read_first:**
- `/Users/dev/Documents/resume-hub/client/src/features/coverLetters/components/__tests__/TemplateTable.test.tsx`

---

### Task 123-00-02

**Title:** Add clone test cases to TemplateFormDialog.test.tsx

**Acceptance Criteria:**
- `client/src/features/coverLetters/components/__tests__/TemplateFormDialog.test.tsx` contains `describe('clone mode')` block
- The block contains `it.todo('should pre-fill form with cloned template data')`
- The block contains `it.todo('should call createTemplate (not updateTemplate) when saving in clone mode')`
- The block contains `it.todo('should show Template created toast after successful clone save')`

**Action:**
Add the following `describe('clone mode')` block to the existing `TemplateFormDialog.test.tsx` file after the existing describe block:

```typescript
  describe('clone mode', () => {
    it.todo('should pre-fill form with cloned template data');
    it.todo('should call createTemplate (not updateTemplate) when saving in clone mode');
    it.todo('should show Template created toast after successful clone save');
  });
```

**verify:**
<automated>npx vitest run TemplateFormDialog.test.tsx --reporter=verbose 2>&1 | grep -E "clone|CL-05"</automated>

**read_first:**
- `/Users/dev/Documents/resume-hub/client/src/features/coverLetters/components/__tests__/TemplateFormDialog.test.tsx`

---

### Task 123-00-03

**Title:** Add clone test cases to cover-letter-templates.service.spec.ts

**Acceptance Criteria:**
- `server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts` contains `describe('clone (CL-05)')` block
- The block contains `it.todo('should create a new template with (Copy) suffix in name')`
- The block contains `it.todo('should preserve category from original template')`
- The block contains `it.todo('should preserve content from original template')`
- The block contains `it.todo('should return null if template does not belong to user')`

**Action:**
Add the following `describe('clone (CL-05)')` block to the existing `cover-letter-templates.service.spec.ts` file after the existing `describe('remove (CL-04)')` block:

```typescript
  describe('clone (CL-05)', () => {
    it.todo('should create a new template with (Copy) suffix in name');
    it.todo('should preserve category from original template');
    it.todo('should preserve content from original template');
    it.todo('should return null if template does not belong to user');
  });
```

**verify:**
<automated>npm test -- --testPathPattern="cover-letter-templates.service" 2>&1 | grep -i clone</automated>

**read_first:**
- `/Users/dev/Documents/resume-hub/server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts`

---

## Phase 123 - Clone Feature - Wave 1: Backend Clone Endpoint + RTK Query Mutation

This wave implements the backend `clone()` service method, `POST /cover-letter-templates/:id/clone` controller endpoint, and the RTK Query `cloneCoverLetterTemplate` mutation.

**Requirements:** CL-05

---

### Task 123-01-01

**Title:** Add clone() method to CoverLetterTemplatesService

**Acceptance Criteria:**
- `server/src/cover-letter-templates/cover-letter-templates.service.ts` contains `async clone(id: string, userId: string)` method
- The method calls `this.prisma.coverLetterTemplate.findFirst({ where: { id, userId } })`
- The method calls `this.prisma.coverLetterTemplate.create({ data: { name: \`\${existing.name} (Copy)\`, category: existing.category, content: existing.content as any, userId } })`
- The method returns `null` if the template is not found
- `server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts` has `mockPrisma.coverLetterTemplate.create` added to the mock

**Action:**
Add the following `clone` method to `CoverLetterTemplatesService` in `cover-letter-templates.service.ts`, after the `remove` method:

```typescript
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

Also update the mock in `cover-letter-templates.service.spec.ts` to add `create: jest.fn()` to `mockPrisma.coverLetterTemplate`.

**verify:**
<automated>npm test -- --testPathPattern="cover-letter-templates.service" 2>&1 | grep -i clone</automated>

**read_first:**
- `/Users/dev/Documents/resume-hub/server/src/cover-letter-templates/cover-letter-templates.service.ts`
- `/Users/dev/Documents/resume-hub/server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts`

---

### Task 123-01-02

**Title:** Add POST :id/clone endpoint to CoverLetterTemplatesController

**Acceptance Criteria:**
- `server/src/cover-letter-templates/cover-letter-templates.controller.ts` imports `HttpCode` and `HttpStatus`
- The controller has a `@Post(':id/clone')` method decorated with `@HttpCode(HttpStatus.CREATED)`
- The method calls `this.service.clone(id, req.user.id)`

**Action:**
Add the following `clone` endpoint to `CoverLetterTemplatesController` after the `remove` method:

```typescript
  @Post(':id/clone')
  @HttpCode(HttpStatus.CREATED)
  async clone(@Request() req: any, @Param('id') id: string) {
    return this.service.clone(id, req.user.id);
  }
```

**verify:**
<automated>npm run lint:ci 2>&1 | grep -E "clone|controller" || true</automated>

**read_first:**
- `/Users/dev/Documents/resume-hub/server/src/cover-letter-templates/cover-letter-templates.controller.ts`

---

### Task 123-01-03

**Title:** Add cloneCoverLetterTemplate mutation to RTK Query API

**Acceptance Criteria:**
- `client/src/features/coverLetters/coverLetterTemplatesApi.ts` contains `cloneCoverLetterTemplate: builder.mutation<CoverLetterTemplate, string>({...})` in endpoints
- The mutation query uses `url: \`/cover-letter-templates/\${id}/clone\`, method: 'POST'`
- The mutation has `invalidatesTags: ['CoverLetterTemplate']`
- `useCloneCoverLetterTemplateMutation` is exported

**Action:**
Add the following mutation to the `endpoints` builder in `coverLetterTemplatesApi.ts`, after `deleteCoverLetterTemplate`:

```typescript
    cloneCoverLetterTemplate: builder.mutation<CoverLetterTemplate, string>({
      query: (id) => ({
        url: `/cover-letter-templates/${id}/clone`,
        method: 'POST',
      }),
      invalidatesTags: ['CoverLetterTemplate'],
    }),
```

Add `useCloneCoverLetterTemplateMutation` to the exported hook:

```typescript
export const {
  useGetCoverLetterTemplatesQuery,
  useGetCoverLetterTemplateQuery,
  useCreateCoverLetterTemplateMutation,
  useUpdateCoverLetterTemplateMutation,
  useDeleteCoverLetterTemplateMutation,
  useCloneCoverLetterTemplateMutation, // ADD
} = coverLetterTemplatesApi;
```

**verify:**
<automated>npx vitest run coverLetterTemplatesApi.test.ts --reporter=verbose 2>&1 | grep -E "clone|CL-05" || echo "No api test file - verify via lint"</automated>

**read_first:**
- `/Users/dev/Documents/resume-hub/client/src/features/coverLetters/coverLetterTemplatesApi.ts`

---

## Phase 123 - Clone Feature - Wave 2: Frontend Clone Button + Dialog Integration

This wave adds the clone button to TemplateTable, wires up the onClone handler, and adds isCloning prop to TemplateFormDialog.

**Requirements:** CL-05

---

### Task 123-02-01

**Title:** Add clone button to TemplateTable Actions column

**Acceptance Criteria:**
- `client/src/features/coverLetters/components/TemplateTable.tsx` imports `ContentCopy` from `@mui/icons-material`
- `TemplateTableProps` interface has `onClone: (template: CoverLetterTemplate) => void`
- The `TemplateTable` component accepts `onClone` in props
- The Actions TableCell contains `<IconButton onClick={() => onClone(template)} size="small" title="Duplicate"><ContentCopy /></IconButton>` between Edit and Delete buttons

**Action:**
1. Add `import ContentCopy from '@mui/icons-material/ContentCopy';` to the imports from `@mui/icons-material`

2. Update `TemplateTableProps` interface:
```typescript
interface TemplateTableProps {
  onEdit: (template: CoverLetterTemplate) => void;
  onDelete: (template: CoverLetterTemplate) => void;
  onClone: (template: CoverLetterTemplate) => void;
}
```

3. Update component signature:
```typescript
export default function TemplateTable({ onEdit, onDelete, onClone }: TemplateTableProps) {
```

4. Add clone button to Actions TableCell, between Edit and Delete:
```typescript
                  <IconButton
                    onClick={() => onClone(template)}
                    size="small"
                    title="Duplicate"
                  >
                    <ContentCopy />
                  </IconButton>
                  <IconButton
                    onClick={() => onEdit(template)}
                    size="small"
                    title="Edit"
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    onClick={() => onDelete(template)}
                    size="small"
                    title="Delete"
                  >
                    <DeleteIcon />
                  </IconButton>
```

**verify:**
<automated>npx vitest run TemplateTable.test.tsx --reporter=verbose 2>&1 | grep -E "clone|CL-05"</automated>

**read_first:**
- `/Users/dev/Documents/resume-hub/client/src/features/coverLetters/components/TemplateTable.tsx`

---

### Task 123-02-02

**Title:** Wire up onClone handler in CoverLetterTemplateListPage

**Acceptance Criteria:**
- `CoverLetterTemplateListPage.tsx` imports `useCloneCoverLetterTemplateMutation`
- The page has `const [cloneTemplate] = useCloneCoverLetterTemplateMutation();`
- `TemplateTable` receives `onClone={handleCloneClick}`
- `handleCloneClick` calls `cloneTemplate(template.id)`, then opens the form with the returned template as `editingTemplate` and `isCloning=true`

**Action:**
1. Add `useCloneCoverLetterTemplateMutation` to the existing import from `coverLetterTemplatesApi`:
```typescript
import {
  useCreateCoverLetterTemplateMutation,
  useUpdateCoverLetterTemplateMutation,
  useDeleteCoverLetterTemplateMutation,
  useCloneCoverLetterTemplateMutation,
} from '@/features/coverLetters/coverLetterTemplatesApi';
```

2. Add the clone mutation hook:
```typescript
const [cloneTemplate] = useCloneCoverLetterTemplateMutation();
```

3. Add state for cloning (add after existing state):
```typescript
const [cloningTemplate, setCloningTemplate] = useState<CoverLetterTemplate | null>(null);
```

4. Add `isCloning` state (add after cloningTemplate):
```typescript
const [isCloning, setIsCloning] = useState(false);
```

5. Add handleCloneClick handler:
```typescript
const handleCloneClick = async (template: CoverLetterTemplate) => {
  try {
    const result = await cloneTemplate(template.id).unwrap();
    setCloningTemplate(result);
    setIsCloning(true);
    setFormOpen(true);
  } catch {
    dispatch(showSnackbar({ message: 'Failed to clone template', severity: 'error' }));
  }
};
```

6. Update handleFormClose to also reset isCloning and cloningTemplate:
```typescript
const handleFormClose = () => {
  setFormOpen(false);
  setEditingTemplate(null);
  setCloningTemplate(null);
  setIsCloning(false);
};
```

7. Update TemplateTable call to include onClone:
```typescript
<TemplateTable onEdit={handleEdit} onDelete={handleDeleteClick} onClone={handleCloneClick} />
```

8. Update TemplateFormDialog to pass cloningTemplate and isCloning:
```typescript
<TemplateFormDialog
  open={formOpen}
  onClose={handleFormClose}
  editingTemplate={cloningTemplate || editingTemplate}
  isCloning={isCloning}
/>
```

**verify:**
<automated>npx vitest run CoverLetterTemplateListPage.test.tsx --reporter=verbose 2>&1 | grep -E "clone|CL-05" || echo "No list page test - verify via lint"</automated>

**read_first:**
- `/Users/dev/Documents/resume-hub/client/src/features/coverLetters/components/CoverLetterTemplateListPage.tsx`

---

### Task 123-02-03

**Title:** Add isCloning prop to TemplateFormDialog

**Acceptance Criteria:**
- `TemplateFormDialog.tsx` accepts `isCloning?: boolean` prop
- In `onSubmit`, when `editingTemplate && isCloning` is true, it calls `createTemplate(data)` (not `updateTemplate`)
- When `isCloning` is true, the dialog title shows `'Create Template'` (not `'Edit Template'`)
- The button label shows `'Create'` (not `'Save'`) when `isCloning` is true

**Action:**
1. Add `isCloning?: boolean` to `TemplateFormDialogProps`:
```typescript
interface TemplateFormDialogProps {
  open: boolean;
  onClose: () => void;
  editingTemplate?: CoverLetterTemplate | null;
  isCloning?: boolean;
}
```

2. Destructure `isCloning` in the component:
```typescript
export default function TemplateFormDialog({
  open,
  onClose,
  editingTemplate,
  isCloning, // ADD
}: TemplateFormDialogProps) {
```

3. Update `onSubmit` to use createTemplate when isCloning:
```typescript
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

4. Update dialog title to show 'Create Template' when isCloning:
```typescript
      <DialogTitle>{isCloning ? 'Create Template' : editingTemplate ? 'Edit Template' : 'Create Template'}</DialogTitle>
```

5. Update button label to show 'Create' when isCloning:
```typescript
          {isLoading ? <CircularProgress size={24} /> : isCloning ? 'Create' : editingTemplate ? 'Save' : 'Create'}
```

**verify:**
<automated>npx vitest run TemplateFormDialog.test.tsx --reporter=verbose 2>&1 | grep -E "clone|CL-05"</automated>

**read_first:**
- `/Users/dev/Documents/resume-hub/client/src/features/coverLetters/components/TemplateFormDialog.tsx`

---

## Verification

After completing all waves:

1. Run `npm run lint:ci` from the repository root to verify no linting errors
2. Run `npm run test:ci` to verify all tests pass
3. All `it.todo` cases in the test files remain as TODOs (feature tests not yet implemented)

## must_haves

### truths
- User sees a clone/duplicate icon button next to Edit and Delete in the template list
- User can click clone and the dialog opens with pre-filled data from the original
- User sees "(Copy)" suffix in the template name when cloning
- User can edit any fields and save, creating a new template
- User sees "Template created" toast after saving a cloned template
- User does not see "(Copy)" in the name of templates after refreshing the page (new template persists)

### artifacts
- path: "server/src/cover-letter-templates/cover-letter-templates.service.ts"
  provides: "clone() method that duplicates template with (Copy) suffix"
- path: "server/src/cover-letter-templates/cover-letter-templates.controller.ts"
  provides: "POST /:id/clone endpoint"
- path: "client/src/features/coverLetters/coverLetterTemplatesApi.ts"
  provides: "cloneCoverLetterTemplate mutation with invalidatesTags"
- path: "client/src/features/coverLetters/components/TemplateTable.tsx"
  provides: "Clone IconButton in Actions column"
- path: "client/src/features/coverLetters/components/TemplateFormDialog.tsx"
  provides: "isCloning prop handling for create vs update flow"

### key_links
- from: "CoverLetterTemplateListPage.tsx"
  to: "coverLetterTemplatesApi.cloneCoverLetterTemplate"
  via: "useCloneCoverLetterTemplateMutation hook"
- from: "TemplateTable.tsx"
  to: "CoverLetterTemplateListPage.tsx"
  via: "onClone prop callback"
- from: "TemplateFormDialog.tsx"
  to: "coverLetterTemplatesApi"
  via: "createTemplate (clone mode) vs updateTemplate (edit mode)"
