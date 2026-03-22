# Resume Templates

This directory contains HTML template implementations for the resume builder.

## Template Architecture

- **HTML Templates**: Used for preview in the UI and web viewing
- **PDF Templates**: Used for generating downloadable PDF resumes
- Both templates receive the same `TemplateProps` data model
- The `templateDefinitions` array in `templateRegistry.ts` links PDF and HTML versions together
- Each template has its own subdirectory with an `definition.ts` file that exports both render functions

## Adding a New Template

Adding a new template requires updates in **multiple files** across the codebase. This guide walks through each location.

### 1. Create the Template Subdirectory

Create a new directory in `client/src/features/resumes/components/templates/`:

```
YourTemplate/
  definition.ts    # Exports id, name, description, renderPdf, renderHtml, themeColor
  YourTemplateHtml.tsx
```

### 2. Create the HTML Template

File: `client/src/features/resumes/components/templates/YourTemplate/YourTemplateHtml.tsx`

```tsx
import React from 'react';
import type { TemplateProps } from '@/features/resumes/utils/templateProps';

export const YourTemplateHtml: React.FC<TemplateProps> = (props) => {
  // Your template implementation
  return <div>...</div>;
};
```

### 3. Create the PDF Template

File: `client/src/features/resumes/components/resume-pdf/templates/YourTemplate/YourTemplatePdf.tsx`

```tsx
import React from 'react';
import { Page, View, Text } from '@react-pdf/renderer';
import type { TemplateProps } from '@/features/resumes/utils/templateProps';

export const YourTemplatePdf: React.FC<TemplateProps> = (props) => {
  return (
    <Page size="A4">
      {/* Your PDF template implementation */}
    </Page>
  );
};
```

### 4. Create the Definition File

File: `client/src/features/resumes/components/templates/YourTemplate/definition.ts`

```tsx
import type { FC } from 'react';
import type { TemplateProps } from '@/features/resumes/utils/templateProps';
import { YourTemplateHtml } from './YourTemplateHtml';
import { YourTemplatePdf } from '../../resume-pdf/templates/YourTemplate/YourTemplatePdf';

export const yourTemplateDefinition = {
  id: 'your-template' as const,
  name: 'Your Template',
  description: 'Description of your template',
  renderPdf: YourTemplatePdf,
  renderHtml: YourTemplateHtml,
  themeColor: '#your-color',
};
```

### 5. Register in templateRegistry.ts

File: `client/src/features/resumes/utils/templateRegistry.ts`

**Add import:**
```tsx
import { yourTemplateDefinition } from '@/features/resumes/components/templates/YourTemplate/definition';
```

**Add to templateDefinitions array:**
```tsx
export const templateDefinitions: TemplateDefinition[] = [
  // ... existing entries
  yourTemplateDefinition,
];
```

Note: `templateRegistry` (for PDF) and the HTML lookup functions (`getHtmlTemplate`, `getTemplateDefinition`) are automatically derived from `templateDefinitions`. No separate registration needed.

### 6. Update TemplateId Type (AUTHORITATIVE SOURCE)

File: `shared/src/resume-template-config.ts`

```tsx
export const ALLOWED_TEMPLATE_IDS = [
  'classic', 'modern', 'minimal', 'two-column', 'executive', 'bold', 'your-template'
] as const;
export type TemplateId = (typeof ALLOWED_TEMPLATE_IDS)[number];
```

This is the **authoritative source** for TemplateId. It is re-exported from:
- `client/src/features/resumes/components/build-resume/types.ts`
- `shared/src/resumes.schema.ts` (for validation)

### 7. Update Client Type Re-export

File: `client/src/features/resumes/components/build-resume/types.ts`

```tsx
// Re-export types from shared config for type safety
// These must match the values in shared/src/resume-template-config.ts
export type TemplateId = 'classic' | 'modern' | 'minimal' | 'two-column' | 'executive' | 'bold' | 'your-template';
```

### 8. Add to Template Gallery

File: `client/src/features/resumes/components/build-resume/TemplateGallery.tsx`

```tsx
const TEMPLATES = [
  // ... existing templates
  {
    id: 'your-template' as TemplateId,
    name: 'Your Template',
    description: 'Description of your template',
  },
] as const;
```

### 9. Update TemplatePreview (Optional — only if custom theme or name needed)

File: `client/src/features/resumes/components/build-resume/TemplatePreview.tsx`

TemplatePreview automatically looks up templates via `getTemplateDefinition(id)` — no manual registration needed. However, if you need custom theme colors or display names for the preview, update these:

**Add theme color (if custom):**
```tsx
const TEMPLATE_THEME_COLORS: Record<TemplateId, string> = {
  // ... existing
  'your-template': '#your-color',
};
```

**Add display name (if different from definition):**
```tsx
const TEMPLATE_NAMES: Record<TemplateId, string> = {
  // ... existing
  'your-template': 'Your Template',
};
```

The `getHtmlTemplateComponent` function in TemplatePreview uses `getTemplateDefinition(id)` internally and requires no changes when adding new templates.

### 10. Update workflowUtils.ts

File: `client/src/features/resumes/utils/workflowUtils.ts`

```tsx
export const ALLOWED_TEMPLATE_IDS = ['classic', 'modern', 'minimal', 'two-column', 'executive', 'bold', 'your-template'] as const;
```

### Summary of Files to Update

| File | What to Change |
|------|----------------|
| `client/src/features/resumes/components/templates/YourTemplate/` | Create directory with definition.ts and Html component |
| `client/src/features/resumes/components/resume-pdf/templates/YourTemplate/YourTemplatePdf.tsx` | Create PDF component |
| `client/src/features/resumes/utils/templateRegistry.ts` | Import definition, add to templateDefinitions array |
| `shared/src/resume-template-config.ts` | Add to ALLOWED_TEMPLATE_IDS (authoritative source) |
| `client/src/features/resumes/components/build-resume/types.ts` | Re-export TemplateId type |
| `client/src/features/resumes/components/build-resume/TemplateGallery.tsx` | Add to TEMPLATES array |
| `client/src/features/resumes/utils/workflowUtils.ts` | Add to ALLOWED_TEMPLATE_IDS |

## Template Discovery

Templates are **self-registering** via the `templateDefinitions` array. Adding to this array automatically provides:
- PDF rendering via `templateRegistry` and `getPdfTemplate()`
- HTML rendering via `getHtmlTemplate()`
- Template metadata via `getTemplateDefinition()`
- Type safety via the `TemplateDefinition` type

No switch statements or manual registry updates are needed for new templates — only import the definition and add it to the array.
