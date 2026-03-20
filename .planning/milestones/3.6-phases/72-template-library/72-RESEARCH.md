# Phase 72: Template Library - Research

**Researched:** 2025-03-20
**Domain:** PDF Generation, Template Registry, Utility-First Styling
**Confidence:** HIGH

## Summary
Phase 72 establishes a robust foundation for resume templates in the Resume Hub. By introducing `react-pdf-tailwind`, we align PDF styling with modern web development workflows while maintaining strict ATS compatibility through single-column layouts. The architecture centers around a `templateRegistry.ts` that maps template IDs to React components, allowing for easy expansion and maintenance.

**Primary recommendation:** Use `react-pdf-tailwind` (v2 for Tailwind v3 compatibility or v3 for v4) with a per-template configuration to ensure design isolation and dynamic theme color support.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **Template Registry Architecture:** Centralized utility file (`client/src/features/resumes/utils/templateRegistry.ts`). Simple object mapping `ID -> Component`. stores only component reference. Defaults to `classic`.
- **react-pdf-tailwind Integration:** Each template defines its own Tailwind configuration instance. Dynamic styling via "Inline Style Mix" (Tailwind for layout, inline `style` for dynamic color). Font family via safe-list of ATS-compliant fonts. Include contrast utility.
- **Visual Identity (STRICT SINGLE-COLUMN):**
  - **Classic:** Traditional, top-down ATS layout.
  - **Modern:** Bold single-column, horizontal dividers, emphasized typography. No sidebars.
  - **Minimal:** Clean single-column, left-aligned section labels, indented content. No sidebars.
  - **Shared Elements:** All templates share a consistent Header and restrict color to accents.
- **Component Reusability:** Shared sections as prop-driven components. Globally consistent `BulletList`. Global `Section` wrapper. Simplicity first (direct imports).

### Claude's Discretion
- (None specified in CONTEXT.md, follows general architectural best practices)

### Deferred Ideas (OUT OF SCOPE)
- **Two-Column Layouts:** Explicitly excluded to maintain high ATS parsing success rates.
- **Custom Section Registry:** Deferred until a specific need for template-specific section overrides arises.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| REG-01 | Implement Template Registry | Standardized mapping in `templateRegistry.ts` identified as primary architecture. |
| STY-01 | Integrate react-pdf-tailwind | Verified library capabilities and identified "Inline Style Mix" strategy for dynamic colors. |
| TMP-01 | Classic Template Implementation | Single-column ATS-friendly layout research confirms this as the gold standard. |
| TMP-02 | Modern Template Implementation | Use of horizontal dividers and bold typography verified as modern but ATS-safe. |
| TMP-03 | Minimal Template Implementation | Research supports left-aligned labels and whitespace-focused design for readability. |
| COM-01 | Shared Component Library | Refactoring existing assets into prop-driven shared components ensures consistency. |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@react-pdf/renderer` | ^4.3.2 | PDF Generation | Industry standard for React-based PDF creation. |
| `react-pdf-tailwind` | ^2.0.0+ | Utility Styling | Bridges Tailwind CSS with the Yoga layout engine of react-pdf. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `tinycolor2` | ^1.6.0 | Color Manipulation | For calculating contrast (light/dark text) based on theme color. |

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/resumes/
├── components/
│   ├── ResumePDF.tsx           # Entry point
│   └── resume-pdf/
│       ├── templates/          # Concrete template implementations
│       │   ├── ClassicTemplate.tsx
│       │   ├── ModernTemplate.tsx
│       │   └── MinimalTemplate.tsx
│       ├── shared/             # Reusable PDF components
│       │   ├── PDFHeader.tsx
│       │   ├── PDFSection.tsx
│       │   └── PDFBulletList.tsx
│       └── utils/
│           └── tailwind.ts     # Global PDF Tailwind instance/helpers
└── utils/
    └── templateRegistry.ts     # The Registry
```

### Pattern 1: Template Registry
**What:** A centralized map of IDs to React components.
**When to use:** To decouple the selection of a template from its implementation and the main rendering logic.
**Example:**
```typescript
import ClassicTemplate from '../components/resume-pdf/templates/ClassicTemplate';
import ModernTemplate from '../components/resume-pdf/templates/ModernTemplate';

export const templateRegistry = {
  classic: ClassicTemplate,
  modern: ModernTemplate,
  minimal: MinimalTemplate,
} as const;

export type TemplateId = keyof typeof templateRegistry;

export const getTemplate = (id: string) => {
  return templateRegistry[id as TemplateId] || templateRegistry.classic;
};
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Tailwind parsing | Custom regex for classes | `react-pdf-tailwind` | Handles Yoga layout engine edge cases and standard Tailwind spec. |
| Contrast checking | Manual YIQ calculation | `tinycolor2` or simple YIQ helper | Reliability across edge cases (vibrant colors). |

## Common Pitfalls

### Pitfall 1: Flex Direction Default
**What goes wrong:** Layouts appear stacked vertically when horizontal alignment was expected.
**Why it happens:** `react-pdf` (Yoga) defaults `flex-direction` to `column`, unlike web `flex-row`.
**How to avoid:** Always explicitly use `flex-row` in Tailwind classes for horizontal layouts.

### Pitfall 2: Custom Fonts Registry
**What goes wrong:** PDF fails to render or falls back to standard fonts (Helvetica/Times).
**Why it happens:** Fonts must be registered with `Font.register` *before* use in `tw()` or styles.
**How to avoid:** Centralize font registration in a initialization utility.

### Pitfall 3: Re-rendering Performance
**What goes wrong:** PDF generation lags or hangs during typing in the editor.
**Why it happens:** `PDFDownloadLink` or `PDFViewer` renders on every state change.
**How to avoid:** Use `useDebounce` or trigger rendering only on demand (e.g., when the "Preview" tab is active).

## Code Examples

### Standard Template Pattern
```typescript
import { Page, View, Document } from '@react-pdf/renderer';
import { createTw } from 'react-pdf-tailwind';
import { PDFHeader } from '../shared/PDFHeader';

const tw = createTw({
  theme: {
    extend: {
      colors: { primary: '#000' }
    }
  }
});

export const ClassicTemplate = ({ data, themeColor }) => (
  <Document>
    <Page size="A4" style={tw('p-10 font-sans')}>
      <PDFHeader name={data.name} themeColor={themeColor} tw={tw} />
      <View style={tw('mt-6')}>
        {/* Sections... */}
      </View>
    </Page>
  </Document>
);
```

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest |
| Config file | `client/vitest.config.ts` |
| Quick run command | `npm run test` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| REG-01 | Returns correct component for ID | Unit | `vitest templateRegistry.test.ts` | ❌ Wave 0 |
| STY-01 | Applies themeColor dynamically | Integration | `vitest ResumePDF.test.tsx` | ❌ Wave 0 |

## Sources

### Primary (HIGH confidence)
- `react-pdf-tailwind` Documentation - Styling patterns and Yoga engine compatibility.
- `@react-pdf/renderer` Documentation - PDF primitives and Font registration.

### Secondary (MEDIUM confidence)
- ATS Compatibility Guides (2025) - Validation of single-column layout superiority.

## Metadata

**Research date:** 2025-03-20
**Valid until:** 2025-09-20
