# Resume Templates

This directory contains HTML template implementations for the resume builder.

## Adding a New Template

Adding a new template requires updates in **multiple files** across the codebase. This guide walks through each location.

### 1. Create the HTML Template

Create a new file in `client/src/features/resumes/components/templates/`:

```tsx
import React from 'react';
import type { TemplateProps } from '@/features/resumes/utils/templateRegistry';
import { formatDate } from '@/utils/dateFormatter';
import { WORK_HISTORY_TITLE } from '@/features/resumes/utils/resumeRenderModel';
import { resolveTemplateHeader } from '@/features/resumes/utils/templateHeader';

interface YourTemplateHtmlProps extends Omit<TemplateProps, 'stylingTokens'> {
  themeColor?: string;
  fontFamily?: string;
}

export const YourTemplateHtml: React.FC<YourTemplateHtmlProps> = ({
  // ... props
}) => {
  // Your template implementation
  return <div>...</div>;
};
```

### 2. Create the PDF Template

Create a corresponding PDF template in `client/src/features/resumes/components/resume-pdf/templates/`:

```tsx
import React from 'react';
import { Page, View, Text } from '@react-pdf/renderer';
import type { TemplateProps } from '@/features/resumes/utils/templateRegistry';

export const YourTemplatePdf: React.FC<TemplateProps> = ({
  // ... props
}) => {
  return (
    <Page size="A4">
      {/* Your PDF template implementation */}
    </Page>
  );
};
```

### 3. Register in templateRegistry.ts

File: `client/src/features/resumes/utils/templateRegistry.ts`

**Add imports:**
```tsx
import YourTemplateHtml from '@/features/resumes/components/templates/YourTemplateHtml';
import YourTemplatePdf from '@/features/resumes/components/resume-pdf/templates/YourTemplatePdf';
```

**Update TemplateId type:**
```tsx
export type TemplateId = 'classic' | 'modern' | 'minimal' | 'your-template';
```

**Add to templateRegistry:**
```tsx
export const templateRegistry: Record<TemplateId, FC<TemplateProps>> = {
  // ... existing entries
  'your-template': YourTemplatePdf,
};
```

**Add to templateDefinitions:**
```tsx
{
  id: 'your-template',
  name: 'Your Template',
  renderPdf: YourTemplatePdf,
  renderHtml: YourTemplateHtml,
},
```

**Add to htmlTemplateRegistry:**
```tsx
export const htmlTemplateRegistry: Record<TemplateId, FC<TemplateProps>> = {
  // ... existing entries
  'your-template': YourTemplateHtml,
};
```

### 4. Update UI Type Definitions

File: `client/src/features/resumes/components/build-resume/types.ts`

```tsx
export type TemplateId = 'classic' | 'modern' | 'minimal' | 'your-template';
```

### 5. Add to Template Gallery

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

### 6. Update TemplatePreview Component

File: `client/src/features/resumes/components/build-resume/TemplatePreview.tsx`

**Add import:**
```tsx
import { YourTemplateHtml } from '@/features/resumes/components/templates/YourTemplateHtml';
```

**Add theme color:**
```tsx
const TEMPLATE_THEME_COLORS: Record<TemplateId, string> = {
  // ... existing
  'your-template': '#your-color',
};
```

**Add display name:**
```tsx
const TEMPLATE_NAMES: Record<TemplateId, string> = {
  // ... existing
  'your-template': 'Your Template',
};
```

**Add to switch in getHtmlTemplateComponent:**
```tsx
function getHtmlTemplateComponent(id: TemplateId) {
  switch (id) {
    // ... existing cases
    case 'your-template':
      return YourTemplateHtml;
    default:
      return ModernHtml;
  }
}
```

**Add gradient background (optional):**
Update the `background` style in the preview area to handle your template's gradient.

**Update fontFamily assignment:**
```tsx
fontFamily: templateId === 'minimal' ? 'Georgia'
  : templateId === 'classic' ? 'Roboto'
  : templateId === 'your-template' ? 'YourFont'
  : 'Inter',
```

### 7. Update Shared Config (if server validates template IDs)

File: `shared/src/resume-template-config.ts`

```tsx
export const ALLOWED_TEMPLATE_IDS = ['classic', 'modern', 'minimal', 'your-template'] as const;
```

File: `client/src/features/resumes/utils/workflowUtils.ts`

```tsx
export const ALLOWED_TEMPLATE_IDS = ['classic', 'modern', 'minimal', 'your-template'] as const;
```

### Summary of Files to Update

| File | What to Change |
|------|----------------|
| `client/src/features/resumes/components/templates/YourTemplate.tsx` | Create new file |
| `client/src/features/resumes/components/resume-pdf/templates/YourTemplate.tsx` | Create new file |
| `client/src/features/resumes/utils/templateRegistry.ts` | Import, type, registry entries |
| `client/src/features/resumes/components/build-resume/types.ts` | TemplateId type |
| `client/src/features/resumes/components/build-resume/TemplateGallery.tsx` | TEMPLATES array |
| `client/src/features/resumes/components/build-resume/TemplatePreview.tsx` | Theme colors, names, component switch |
| `shared/src/resume-template-config.ts` | ALLOWED_TEMPLATE_IDS |
| `client/src/features/resumes/utils/workflowUtils.ts` | ALLOWED_TEMPLATE_IDS |

## Template Architecture

- **HTML Templates**: Used for preview in the UI and web viewing
- **PDF Templates**: Used for generating downloadable PDF resumes
- Both templates receive the same `TemplateProps` data model
- The `templateDefinitions` array in `templateRegistry.ts` links the PDF and HTML versions together
