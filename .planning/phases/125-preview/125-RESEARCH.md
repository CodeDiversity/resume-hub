# Phase 125: Preview - Research

**Researched:** 2026-03-22
**Domain:** Cover letter preview modal with personalization substitution display
**Confidence:** HIGH

## Summary

Phase 125 implements a preview modal for personalized cover letters before PDF generation. The key components are: (1) a `CoverLetterPreviewModal` component that displays the cover letter with all `{{company}}`, `{{jobTitle}}`, and `{{hiringManager}}` placeholders substituted using the existing `substitutePlaceholders` utility from Phase 124, (2) a validation function to detect unfilled placeholders (company/jobTitle that remain as raw `{{...}}` syntax when values are blank), and (3) UI integration into `ApplicationList` with a preview button for rows that have linked cover letters.

The preview modal renders the full `CoverLetterContent` structure (salutation, opening, body paragraphs, closing, signature) with proper formatting. Unfilled placeholders are detected by scanning for remaining `{{company}}` and `{{jobTitle}}` patterns in the substituted output and highlighted in red. The modal blocks PDF generation by disabling the download button when unfilled placeholders exist.

**Primary recommendation:** Create `CoverLetterPreviewModal` as a controlled Dialog component that receives the `Application` (with nested `job` and `hiringManager`) and `CoverLetterTemplate` as props, uses the existing `substitutePlaceholders` utility for rendering, and adds a `detectUnfilledPlaceholders` utility function for validation.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| MUI Dialog | 5.x (via @mui/material) | Preview modal container | Consistent with existing modal patterns (InterviewModal, DeleteTemplateDialog) |
| React hooks | Built-in | Local state management | Modal open/close, preview content |
| TypeScript | 5.x | Type safety for props and validation | Project-wide standard |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Vitest | Latest | Unit tests for placeholder detection | Per-project testing standard |

### No New Dependencies
This phase adds only one new utility function and one new component. No new npm packages are required.

---

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/coverLetters/
├── components/
│   ├── CoverLetterPreviewModal.tsx   # NEW: Preview modal
│   └── CoverLetterPreview.tsx       # NEW: Preview content renderer (optional sub-component)
├── utils/
│   ├── detectUnfilledPlaceholders.ts # NEW: Validation utility
│   └── __tests__/
│       └── detectUnfilledPlaceholders.test.ts  # NEW: Tests
└── types/
    └── personalization.d.ts          # Existing - PersonalizationValues
```

### Pattern 1: Modal Dialog Component
**What:** `CoverLetterPreviewModal` wraps MUI Dialog with cover letter preview content
**When to use:** When user wants to see personalized cover letter before PDF generation
**Example:**
```typescript
// Source: InterviewModal.tsx (existing pattern)
interface CoverLetterPreviewModalProps {
  open: boolean;
  onClose: () => void;
  application: Application;       // Contains job.company, job.title, hiringManager
  coverLetterTemplate: CoverLetterTemplate;  // Contains content with placeholders
  onGeneratePdf?: () => void;     // Phase 126 hook
}
```

### Pattern 2: Placeholder Detection
**What:** Utility function to scan substituted content for unfilled placeholders
**When to use:** Before rendering preview and before PDF generation
**Implementation approach:**
```typescript
// Scans CoverLetterContent for raw {{company}} or {{jobTitle}} patterns
// {{hiringManager}} is NEVER raw because substitutePlaceholders falls back to "Hiring Manager"
export function detectUnfilledPlaceholders(content: CoverLetterContent): string[] {
  const unfilled: string[] = [];
  const text = [content.salutation, content.opening, ...content.body, content.closing, content.signature].join(' ');
  if (text.includes('{{company}}')) unfilled.push('company');
  if (text.includes('{{jobTitle}}')) unfilled.push('jobTitle');
  return unfilled;
}
```

### Pattern 3: Highlighted Text Rendering
**What:** Render preview text with unsubstituted placeholders shown in red
**When to use:** In the preview modal body text
**Example:**
```typescript
// Renders text with {{placeholder}} patterns highlighted in red
function renderHighlightedText(text: string): React.ReactNode {
  const parts = text.split(/((\{\{company\}\}|\{\{jobTitle\}\}|\{\{hiringManager\}\}))/g);
  return parts.map((part, i) => {
    if (['{{company}}', '{{jobTitle}}', '{{hiringManager}}'].includes(part)) {
      return (
        <Box component="span" sx={{ color: 'error.main', fontWeight: 'bold' }}>
          {part}
        </Box>
      );
    }
    return part;
  });
}
```

### Anti-Patterns to Avoid
- **Don't create a new modal library dependency:** Use existing MUI Dialog pattern already used throughout the codebase
- **Don't modify `substitutePlaceholders`:** The utility is correct as-is. Add a separate detection function rather than changing existing behavior
- **Don't render raw HTML:** Use MUI Typography/Box components to avoid XSS vulnerabilities

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Modal container | Build custom modal with Portal | MUI Dialog | Accessible, keyboard-navigable, consistent styling |
| Placeholder substitution | Reimplement string replacement | Existing `substitutePlaceholders` | Already tested, handles all edge cases |
| Red highlighting | Use dangerouslySetInnerHTML | Split and map parts with styled spans | XSS safe, proper React rendering |

---

## Common Pitfalls

### Pitfall 1: Missing Job Data Causes Raw Placeholders
**What goes wrong:** Preview shows `{{company}}` literally when `job.company` is blank
**Why it happens:** `substitutePlaceholders` leaves `{{company}}` raw when `values.company` is blank/empty string
**How to avoid:** The `detectUnfilledPlaceholders` function scans for `{{company}}` and `{{jobTitle}}` patterns in the output. Show validation error if found.
**Warning signs:** Application without company name in the linked Job record

### Pitfall 2: HiringManager Fallback Masks Validation
**What goes wrong:** `{{hiringManager}}` is always substituted (with value or "Hiring Manager"), so it never appears as a raw placeholder
**Why it happens:** `substitutePlaceholders` always replaces `{{hiringManager}}` with the value or "Hiring Manager" fallback
**How to avoid:** PER-05 validation only checks for `{{company}}` and `{{jobTitle}}` raw patterns. HiringManager is always "filled" by design (PER-03 fallback).

### Pitfall 3: Type Mismatch Between Application.job and PersonalizationValues
**What goes wrong:** `PersonalizationValues.jobTitle` expects string but `application.job.title` is the source
**Why it happens:** Job.title maps to PersonalizationValues.jobTitle per Phase 124 plan (D-07)
**How to avoid:** Map explicitly: `jobTitle: application.job.title`

### Pitfall 4: Application Without Linked Cover Letter
**What goes wrong:** Preview button shown when no cover letter is linked
**Why it happens:** Preview button in ApplicationList should only appear when `application.coverLetterId` is truthy
**How to avoid:** Conditional render: `{application.coverLetterId && <PreviewButton />}`

---

## Code Examples

### Utility: detectUnfilledPlaceholders
```typescript
// Source: New utility to create
import type { CoverLetterContent } from '@/features/coverLetters/types/coverLetter';

/**
 * Detects which personalization placeholders remain unfilled in the content.
 * Only checks {{company}} and {{jobTitle}} because {{hiringManager}} always
 * gets replaced (with value or "Hiring Manager" fallback).
 */
export function detectUnfilledPlaceholders(content: CoverLetterContent): string[] {
  const unfilled: string[] = [];
  const allText = [
    content.salutation,
    content.opening,
    ...content.body,
    content.closing,
    content.signature,
  ].join(' ');

  if (allText.includes('{{company}}')) unfilled.push('company');
  if (allText.includes('{{jobTitle}}')) unfilled.push('jobTitle');

  return unfilled;
}
```

### Component: CoverLetterPreviewModal Props Interface
```typescript
// Source: New interface for CoverLetterPreviewModal
import type { Application } from '@/services/applications';
import type { CoverLetterTemplate } from '@/features/coverLetters/types/coverLetter';

interface CoverLetterPreviewModalProps {
  open: boolean;
  onClose: () => void;
  application: Application;
  coverLetterTemplate: CoverLetterTemplate;
  onGeneratePdf?: () => void;  // Hook for Phase 126
}
```

### Building PersonalizationValues from Application
```typescript
// Source: New mapping logic in CoverLetterPreviewModal
import type { PersonalizationValues } from '@/features/coverLetters/types/personalization';

function buildPersonalizationValues(app: Application): PersonalizationValues {
  return {
    company: app.job.company || '',
    jobTitle: app.job.title || '',
    hiringManager: app.hiringManager || '',
  };
}
```

### Highlighting Unfilled Placeholders
```typescript
// Source: New utility for rendering highlighted text
import { Box, Typography } from '@mui/material';

function renderCoverLetterBlock(text: string): React.ReactNode {
  const parts = text.split(/((\{\{company\}\}|\{\{jobTitle\}\}|\{\{hiringManager\}\}))/g);

  return parts.map((part, i) => {
    if (['{{company}}', '{{jobTitle}}', '{{hiringManager}}'].includes(part)) {
      return (
        <Box
          component="span"
          key={i}
          sx={{
            color: 'error.main',
            backgroundColor: 'error.light',
            px: 0.5,
            borderRadius: 0.5,
            fontWeight: 600,
          }}
        >
          {part}
        </Box>
      );
    }
    return part;
  });
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| No cover letter preview | Preview modal with live substitution | Phase 125 | Users can validate personalization before PDF |
| No placeholder validation | detectUnfilledPlaceholders scans output | Phase 125 | Blocks PDF with unfilled placeholders |

**Deprecated/outdated:**
- None in this phase domain

---

## Open Questions

1. **Should the preview modal include a "Download PDF" button that is disabled when validation fails, or should it only show the validation error without any download affordance?**
   - What we know: Success criteria says "System blocks PDF generation and shows validation error" - this implies the button exists but is disabled
   - Recommendation: Include disabled "Download PDF" button in the modal, with tooltip explaining what's missing

2. **Where should the preview button live in ApplicationList - in the Cover Letter column or Actions column?**
   - What we know: ApplicationList has a "Cover Letter" column showing template name, and an "Actions" column with edit/delete
   - Recommendation: Add a preview icon button in the Cover Letter column (similar to how InterviewCountCell works in the Stage column), since preview is specific to the cover letter feature

3. **Should the validation error list specific fields (e.g., "Missing: company, jobTitle") or show a generic message?**
   - What we know: detectUnfilledPlaceholders returns specific field names
   - Recommendation: Show specific field names so user knows exactly what to fix in the Job record

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (existing project standard) |
| Config file | client/vitest.config.ts |
| Quick run command | `cd client && npx vitest run src/features/coverLetters/utils/__tests__/detectUnfilledPlaceholders.test.ts --reporter=dot` |
| Full suite command | `cd client && npx vitest run --reporter=dot` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|------------------|--------------|
| PER-04 | Preview modal displays cover letter with substituted values | unit + component | `vitest run CoverLetterPreviewModal` | No - Wave 0 |
| PER-04 | Unfilled placeholders shown in red/highlighted | unit | `vitest run detectUnfilledPlaceholders` | No - Wave 0 |
| PER-05 | System blocks PDF when placeholders unfilled | unit | `vitest run detectUnfilledPlaceholders --reporter=verbose` | No - Wave 0 |
| PER-05 | Validation detects {{company}} raw in output | unit | `vitest run detectUnfilledPlaceholders` | No - Wave 0 |
| PER-05 | Validation detects {{jobTitle}} raw in output | unit | `vitest run detectUnfilledPlaceholders` | No - Wave 0 |

### Wave 0 Gaps
- [ ] `client/src/features/coverLetters/utils/detectUnfilledPlaceholders.ts` - Validation utility for PER-05
- [ ] `client/src/features/coverLetters/utils/__tests__/detectUnfilledPlaceholders.test.ts` - Unit tests
- [ ] `client/src/features/coverLetters/components/CoverLetterPreviewModal.tsx` - Main preview component
- [ ] `client/src/features/coverLetters/components/__tests__/CoverLetterPreviewModal.test.tsx` - Component tests
- [ ] `client/src/features/coverLetters/components/__tests__/renderHighlightedText.test.ts` - Helper function tests

---

## Sources

### Primary (HIGH confidence)
- Phase 124 plan (`124-01-PLAN.md`) - substitutePlaceholders implementation details, PersonalizationValues interface
- `client/src/features/coverLetters/utils/substitutePlaceholders.ts` - Existing substitution utility
- `client/src/features/coverLetters/types/coverLetter.d.ts` - CoverLetterContent interface
- `client/src/features/coverLetters/types/personalization.d.ts` - PersonalizationValues interface
- `client/src/services/applications.ts` - Application interface with job relation and hiringManager

### Secondary (MEDIUM confidence)
- `client/src/features/interviews/components/InterviewModal.tsx` - Modal pattern reference
- `client/src/features/coverLetters/components/DeleteTemplateDialog.tsx` - Dialog with error handling
- `client/src/features/applications/components/ApplicationList.tsx` - Where preview button will be integrated

### Tertiary (LOW confidence)
- None - all patterns verified through existing codebase

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Only uses existing MUI + React patterns already in codebase
- Architecture: HIGH - Follows established component patterns from InterviewModal and existing dialogs
- Pitfalls: MEDIUM - Some uncertainty about exact UI placement and button placement decisions

**Research date:** 2026-03-22
**Valid until:** 2026-04-22 (60 days - this phase is well-defined and stable)
