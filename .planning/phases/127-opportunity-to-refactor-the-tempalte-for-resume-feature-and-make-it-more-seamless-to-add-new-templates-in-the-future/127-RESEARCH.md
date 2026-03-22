# Phase 127: Template Registration Refactor - Research

**Researched:** 2026-03-22
**Domain:** Frontend architecture / React component registration pattern
**Confidence:** HIGH

## Summary

The resume template system currently requires editing 5+ files to add a single new template. The root cause is three parallel registries (`templateRegistry`, `templateDefinitions`, `htmlTemplateRegistry`) plus a hardcoded switch in `TemplatePreview` and a static `TEMPLATES` array in `TemplateGallery`. The refactor consolidates to per-template folders with co-located `definition.ts` files and a central registry that re-exports from those definitions. Migration is one-by-one (Classic first) so the app never goes broken.

**Primary recommendation:** Implement D-01 through D-07 as specified in CONTEXT. Use incremental migration starting with Classic template, verify each checkpoint, then delete old flat files only after full migration is verified. Key technical challenge is eliminating the hardcoded `getHtmlTemplateComponent` switch in `TemplatePreview` and making it derive from `templateDefinitions`.

## User Constraints (from CONTEXT.md)

### Locked Decisions
- TemplateDefinition objects co-located in each template folder (`templates/{TemplateName}/definition.ts`)
- Central registry (`templateRegistry.ts`) imports and re-exports all TemplateDefinitions
- Every template requires both PDF and HTML variants -- no optional variants (D-02)
- TemplateGallery dynamically renders from `templateDefinitions` array -- no separate gallery metadata
- TemplateId type and ALLOWED_TEMPLATE_IDS remain in `shared/src/resume-template-config.ts`
- Incremental one-by-one migration -- Classic first, verify, repeat (D-06)
- Minimum steps to add new template post-refactor: create folder + definition + add components + import in registry (D-07)

### Claude's Discretion
- Exact folder structure naming conventions
- Whether definition.ts exports a default or named export
- How to handle the hardcoded `TEMPLATE_THEME_COLORS` and `TEMPLATE_NAMES` maps in `TemplatePreview`
- Test file organization within per-template folders

### Deferred Ideas (OUT OF SCOPE)
- Cover letter templates (separate system)

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| None mapped | No formal requirements; this is an internal refactor | N/A |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React 18 | (existing) | Component framework | Already in use |
| TypeScript | (existing) | Type safety | Already in use |
| Vitest | (existing) | Test runner | Already configured in `client/vitest.config.ts` |
| MUI Box/Stack/Typography | (existing) | Layout primitives | Already used in TemplateGallery |

### Test Infrastructure
| Property | Value |
|----------|-------|
| Framework | Vitest (jsdom environment) |
| Config file | `client/vitest.config.ts` |
| Setup file | `client/src/test/setup.ts` |
| Quick run | `cd client && npx vitest run --reporter=verbose` |
| Full suite | `cd client && npx vitest run --coverage` |
| Test glob | `src/**/*.{test,spec}.{js,ts,jsx,tsx}` |

**Installation verification (existing):**
- Vitest already in `client/vitest.config.ts`
- Tests already exist at `client/src/features/resumes/utils/templateRegistry.test.ts`
- No new test infrastructure needed

## Architecture Patterns

### Recommended Project Structure (Post-Refactor)

```
client/src/features/resumes/
  components/
    templates/
      ClassicTemplate/
        definition.ts          # TemplateDefinition (id, name, description, renderPdf, renderHtml)
        ClassicHtml.tsx         # HTML component (renamed from ClassicHtml.tsx)
      ModernTemplate/
        definition.ts
        ModernHtml.tsx
      MinimalTemplate/
        definition.ts
        MinimalHtml.tsx
      TwoColumnTemplate/
        definition.ts
        TwoColumnHtml.tsx
      ExecutiveTemplate/
        definition.ts
        ExecutiveHtml.tsx
      BoldTemplate/
        definition.ts
        BoldHtml.tsx
      index.ts                  # Re-exports all definition.ts files as templateDefinitions
    resume-pdf/
      templates/
        ClassicTemplate/
          definition.ts
          ClassicPdf.tsx        # (renamed from ClassicTemplate.tsx)
        ... (same structure per template)
        index.ts                # Re-exports all PDF definition.ts files
  utils/
    templateRegistry.ts         # Refactored to re-export from ./components/templates/index.ts and ./components/resume-pdf/templates/index.ts
```

### Pattern 1: Co-located TemplateDefinition

**What:** Each template folder contains a `definition.ts` that exports the template's metadata and component references.

**When to use:** For every resume template.

**Example:**
```typescript
// client/src/features/resumes/components/templates/ClassicTemplate/definition.ts
import type { FC } from 'react';
import type { TemplateProps } from '@/features/resumes/utils/templateRegistry';
import { ClassicHtml } from './ClassicHtml';
import { ClassicPdf } from '../../resume-pdf/templates/ClassicTemplate/ClassicPdf';

export const classicDefinition = {
  id: 'classic' as const,
  name: 'Classic',
  description: 'Balanced hierarchy with polished dividers',
  renderPdf: ClassicPdf,
  renderHtml: ClassicHtml,
};

export type { TemplateProps };
```

### Pattern 2: Central Registry Re-export

**What:** `templateRegistry.ts` becomes a thin re-export layer that aggregates definitions from per-template folders.

**When to use:** In the central registry file.

**Example:**
```typescript
// client/src/features/resumes/components/templates/index.ts
export { classicDefinition } from './ClassicTemplate/definition';
export { modernDefinition } from './ModernTemplate/definition';
// ... etc

// client/src/features/resumes/utils/templateRegistry.ts (refactored)
// Imports templateDefinitions from the centralized index, then re-exports
import { templateDefinitions } from './components/templates/index';
export { templateDefinitions };
export { getTemplateDefinition } from './utils/templateRegistry'; // keep utility functions
```

### Pattern 3: Dynamic TemplateGallery

**What:** TemplateGallery reads from `templateDefinitions` instead of a hardcoded `TEMPLATES` array.

**Before (hardcoded):**
```typescript
const TEMPLATES = [
  { id: 'classic' as TemplateId, name: 'Classic', description: '...' },
  // ... 5 more
];
```

**After (dynamic):**
```typescript
import { templateDefinitions } from '@/features/resumes/utils/templateRegistry';

export default function TemplateGallery({ selectedTemplateId, onTemplateChange }: TemplateGalleryProps) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
      {templateDefinitions.map((template) => (
        <TemplatePreview
          key={template.id}
          templateId={template.id}
          isSelected={template.id === selectedTemplateId}
          onSelect={() => onTemplateChange(template.id)}
        />
      ))}
    </Stack>
  );
}
```

### Anti-Patterns to Avoid
- **Duplicating metadata in TemplatePreview:** The hardcoded `TEMPLATE_THEME_COLORS` and `TEMPLATE_NAMES` maps must be moved into each `definition.ts` or derived from `templateDefinitions` dynamically. Do not maintain a separate map.
- **Optional HTML template (D-02 violation):** Every template MUST have both `renderPdf` and `renderHtml`. Missing HTML should throw, not silently fallback. The `TemplateDefinition.renderHtml?` optional in current interface needs to become required.
- **Editing multiple files for a new template:** Post-refactor, adding a template should only require: folder creation, definition.ts, component files, and one import in the central registry index. If more edits are needed, the refactor is incomplete.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Template ID validation | Custom `isValidTemplateId` in registry | Keep `shared/src/resume-template-config.ts` validation (D-05) | Central source of truth already exists |
| Per-template component lookup | Manual switch statement | `templateDefinitions.find(t => t.id === id)` | Eliminates hardcoded switch in TemplatePreview |
| Template enumeration | Hardcoded TEMPLATES array in gallery | `templateDefinitions.map(...)` | Single source of truth |

**Key insight:** The current `templateDefinitions` array IS the right structure -- the problem is it's defined inline in `templateRegistry.ts` and requires editing that file for every new template. Moving each definition into its own folder and having the central registry re-export them achieves the same type safety with single-point-of-registration per template.

## Runtime State Inventory

> This is a refactor phase. All state is code-level (no databases, no external services). Runtime state inventory is minimal.

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | None -- templates are code, not data | None |
| Live service config | None -- no external services reference template IDs | None |
| OS-registered state | None | None |
| Secrets/env vars | None | None |
| Build artifacts / installed packages | Stale `node_modules` may have old import paths | Run `npm install` after migration completes to refresh |

**Note:** This is purely a code refactor. The `ALLOWED_TEMPLATE_IDS` in `shared/src/resume-template-config.ts` is NOT being changed -- only the client-side registration system. Resume data stored in databases references template IDs as strings, which remain valid.

## Common Pitfalls

### Pitfall 1: Breaking `TemplatePreview` during migration
**What goes wrong:** `TemplatePreview` uses a hardcoded `getHtmlTemplateComponent` switch to map template IDs to components. During migration, this switch and the `TEMPLATE_THEME_COLORS` / `TEMPLATE_NAMES` maps will become stale.

**Why it happens:** These hardcoded maps are NOT driven from `templateDefinitions`. As templates are moved to new folders, the switch will still point to old import paths temporarily.

**How to avoid:** Migrate `TemplatePreview` LAST, after all templates have been moved to new folder structure. Or create an intermediate `getHtmlTemplateComponent` that reads from `templateDefinitions` as soon as the first template is migrated.

**Warning signs:** After migrating Classic template to new folder, TemplatePreview still renders the old `ClassicHtml` from the flat file location when `ClassicTemplate` is selected.

### Pitfall 2: Circular imports between templateRegistry and per-template folders
**What goes wrong:** `templateDefinitions` needs `TemplateProps` from `templateRegistry`, but per-template `definition.ts` files import components that use `TemplateProps`. This creates a potential circular dependency.

**Why it happens:** Current `TemplateProps` is defined in `templateRegistry.ts`. Per-template components import `TemplateProps` from there. If `definition.ts` also imports from `templateRegistry`, and `templateRegistry` imports from `definition.ts`, circular import forms.

**How to avoid:** Move `TemplateProps` interface to a separate file (e.g., `client/src/features/resumes/utils/templateProps.ts`) that has no imports from registry or templates. Both `templateRegistry.ts` and per-template `definition.ts` can import from it without circular dependency. See D-05: "TemplateDefinition type itself lives in client (has FC<React.ReactElement> dependency)" -- this dependency is the issue.

### Pitfall 3: Stale imports after folder rename before registry update
**What goes wrong:** If Classic's folder is renamed from `templates/ClassicHtml.tsx` to `templates/ClassicTemplate/ClassicHtml.tsx` but the central registry still imports from old path, the app breaks at runtime.

**Why it happens:** TypeScript may not catch import path mismatches if type-only imports are involved.

**How to avoid:** Complete each migration step before proceeding: (1) create new folder + definition.ts + new component files, (2) verify registry re-exports work, (3) delete old flat file only after full verification. Never leave the app in a broken state between steps.

### Pitfall 4: TemplateDefinition interface drift
**What goes wrong:** After refactoring, `TemplateDefinition` in `templateRegistry.ts` and the actual `definition.ts` per-template files may get out of sync.

**Why it happens:** Two sources of truth for the same interface.

**How to avoid:** Per-template `definition.ts` should import and extend the centralized `TemplateDefinition` type, or the type should be defined once in a shared location and both registry and per-template files import it. D-05 says TemplateDefinition lives in client registry -- but per-template files need the same type. Solution: define `TemplateDefinition` in `templateProps.ts` alongside `TemplateProps`.

## Code Examples

### Central registry refactor pattern
```typescript
// client/src/features/resumes/utils/templateRegistry.ts (refactored)
import type { FC } from 'react';
import type { TemplateProps } from './templateProps';

// Re-export all template definitions
export { classicDefinition, modernDefinition, minimalDefinition, twoColumnDefinition, executiveDefinition, boldDefinition } from '@/features/resumes/components/templates';

// Re-export PDF definitions
export { classicPdfDefinition, modernPdfDefinition, /* ... */ } from '@/features/resumes/components/resume-pdf/templates';

// Combined template definitions array
import { classicDefinition } from '@/features/resumes/components/templates/ClassicTemplate/definition';
import { modernDefinition } from '@/features/resumes/components/templates/ModernTemplate/definition';
// ...
export const templateDefinitions: TemplateDefinition[] = [
  classicDefinition,
  modernDefinition,
  // ...
];

export function getTemplateDefinition(id?: string): TemplateDefinition | undefined {
  const templateId = (id as TemplateId) || 'classic';
  return templateDefinitions.find((t) => t.id === templateId);
}

export function getTemplate(id?: string): FC<TemplateProps> {
  const def = getTemplateDefinition(id);
  return def?.renderPdf || templateDefinitions[0].renderPdf;
}
```

### TemplateProps in shared location (to avoid circular imports)
```typescript
// client/src/features/resumes/utils/templateProps.ts
import type { FC } from 'react';
import type { Bullet } from '@/services/bullets';
import type { Job } from '@/services/jobs';
import type { Project } from '@/services/projects';
import type { Skill } from '@/services/skills';
import type { Education } from '@/services/education';
import type { Training } from '@/services/training';
import type { WorkHistoryRenderItem, RenderSectionInput } from '@/features/resumes/utils/resumeRenderModel';
import type { StylingTokens } from '@/features/resumes/utils/stylingTokens';
import type { ResumeBuilderHeader } from '@/features/resumes/components/build-resume/types';

export interface TemplateProps {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  header?: ResumeBuilderHeader;
  job?: Job;
  visibleSections: RenderSectionInput[];
  sectionBullets: Map<string, Bullet[]>;
  workHistory: WorkHistoryRenderItem[];
  skills: Skill[];
  projects: Project[];
  education?: Education[];
  training?: Training[];
  themeColor?: string;
  fontFamily?: string;
  stylingTokens?: StylingTokens;
}

export type TemplateId = 'classic' | 'modern' | 'minimal' | 'two-column' | 'executive' | 'bold';

export interface TemplateDefinition {
  id: TemplateId;
  name: string;
  description?: string;  // Added for gallery (D-03)
  renderPdf: FC<TemplateProps>;
  renderHtml: FC<TemplateProps>;  // Required (D-02), not optional
}
```

### TemplatePreview dynamic lookup (replaces hardcoded switch)
```typescript
// In TemplatePreview.tsx -- replace getHtmlTemplateComponent switch
import { getTemplateDefinition } from '@/features/resumes/utils/templateRegistry';

function getHtmlTemplateComponent(id: TemplateId): FC<TemplateProps> {
  const def = getTemplateDefinition(id);
  if (!def?.renderHtml) {
    throw new Error(`Template ${id} is missing HTML renderer -- all templates require both PDF and HTML (D-02)`);
  }
  return def.renderHtml;
}

// Theme colors from templateDefinitions (move from hardcoded map to definition)
const themeColor = getTemplateDefinition(templateId)?.themeColor || '#333333';
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Flat file templates, 3 parallel registries | Per-template folders with co-located definition.ts | This phase (127) | New template = 1 folder + 1 import |
| Hardcoded TEMPLATES array in TemplateGallery | Dynamic render from templateDefinitions | This phase (127) | Gallery auto-updates when templates added |
| renderHtml optional in TemplateDefinition | renderHtml required (D-02) | This phase (127) | Catches missing HTML at definition time |
| TemplateProps in templateRegistry.ts | TemplateProps in separate templateProps.ts | This phase (127) | Eliminates circular import risk |

**Deprecated/outdated:**
- `htmlTemplateRegistry` Record in `templateRegistry.ts` -- becomes redundant after refactor (templateDefinitions has both renderPdf and renderHtml)
- `TEMPLATE_THEME_COLORS` map in TemplatePreview -- should come from templateDefinitions
- `TEMPLATE_NAMES` map in TemplatePreview -- should come from templateDefinitions.name

## Open Questions

1. **TemplateProps location**
   - What we know: Currently in `templateRegistry.ts`, needs to move to avoid circular imports
   - What's unclear: Whether it should live in `client/src/features/resumes/utils/templateProps.ts` or inside `shared/src/`
   - Recommendation: Keep in `client/` since it references client-only types (ResumeBuilderHeader, WorkHistoryRenderItem). Create `templateProps.ts` in the resumes utils folder.

2. **Per-template theme colors for preview**
   - What we know: `TEMPLATE_THEME_COLORS` in TemplatePreview is a hardcoded map with 6 entries
   - What's unclear: Should theme colors live in `definition.ts` or a separate theme config per template?
   - Recommendation: Add optional `themeColor` and `previewFontFamily` fields to `TemplateDefinition`, fall back to defaults if absent. Keep backward compatible with existing templates that don't have these fields.

3. **Default export vs named export for definition.ts**
   - What we know: CONTEXT says `definition.ts` with TemplateDefinition
   - What's unclear: Should each definition export a default or named export?
   - Recommendation: Named export (`export const classicDefinition`) for consistency with current pattern and easier tree-shaking

4. **Existing TemplateId type duplication**
   - What we know: `TemplateId` exists in 3 places: `shared/src/resume-template-config.ts`, `templateRegistry.ts`, `build-resume/types.ts`
   - What's unclear: After D-05 (TemplateId stays in shared), should the other two be removed?
   - Recommendation: After refactor, `templateRegistry.ts` should import `TemplateId` from `shared/src/resume-template-config.ts` and `build-resume/types.ts` should also import from there, removing local duplicates. Validate that TypeScript/ESBuild doesn't complain about cross-package circular imports.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest |
| Config file | `client/vitest.config.ts` |
| Quick run command | `cd client && npx vitest run --reporter=verbose src/features/resumes/utils/templateRegistry.test.ts` |
| Full suite command | `cd client && npx vitest run --coverage` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| N/A | TemplateDefinition has both renderPdf and renderHtml | unit | `vitest run src/features/resumes/utils/templateRegistry.test.ts` | YES |
| N/A | templateDefinitions array contains all 6 templates | unit | `vitest run src/features/resumes/utils/templateRegistry.test.ts` | YES |
| N/A | TemplateGallery renders all templates from templateDefinitions | unit | `vitest run src/features/resumes/components/build-resume/__tests__/TemplateGallery.test.tsx` | YES |
| N/A | getTemplate(id) returns correct PDF component | unit | `vitest run src/features/resumes/utils/templateRegistry.test.ts` | YES |
| N/A | getHtmlTemplate(id) returns correct HTML component | unit | `vitest run src/features/resumes/utils/templateRegistry.test.ts` | YES |

### Sampling Rate
- **Per task commit:** `cd client && npx vitest run --reporter=verbose` (full suite, < 2 min expected)
- **Per wave merge:** Full suite with coverage
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/features/resumes/utils/templateProps.ts` -- TemplateProps and TemplateDefinition types (moved from templateRegistry.ts)
- [ ] `client/src/features/resumes/utils/templateRegistry.test.ts` -- Update tests for refactored registry (remove `htmlTemplateRegistry` references, update for new structure)
- [ ] `client/src/features/resumes/components/build-resume/__tests__/TemplateGallery.test.tsx` -- Update to not rely on hardcoded TEMPLATES array
- Framework install: Already installed (vitest in client/)

**Migration checkpoint tests (per template migrated):**
- [ ] Classic migration: verify `templateDefinitions` includes Classic, TemplateGallery renders it, TemplatePreview shows it
- [ ] Repeat for each remaining template (Modern, Minimal, TwoColumn, Executive, Bold)
- [ ] Final: verify old flat files can be deleted without breaking anything

## Sources

### Primary (HIGH confidence)
- `client/src/features/resumes/utils/templateRegistry.ts` -- Current registry implementation, the primary file being refactored
- `client/src/features/resumes/components/build-resume/TemplateGallery.tsx` -- Hardcoded TEMPLATES array source
- `client/src/features/resumes/components/build-resume/TemplatePreview.tsx` -- Hardcoded theme colors/names/switch
- `client/vitest.config.ts` -- Test framework configuration
- `client/src/features/resumes/utils/templateRegistry.test.ts` -- Existing registry tests

### Secondary (MEDIUM confidence)
- CONTEXT.md D-01 through D-07 -- Locked implementation decisions from user discussion

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- Using existing infrastructure (Vitest, React, TypeScript)
- Architecture: HIGH -- Pattern well-established, CONTEXT specifies exact structure
- Pitfalls: MEDIUM -- Circular import risk identified from code inspection, not yet validated by running refactor

**Research date:** 2026-03-22
**Valid until:** 2026-04-22 (30 days -- refactor pattern is stable)
