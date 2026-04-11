# Stack Research: Streamlined Builder Flow

**Domain:** React form consolidation (multi-step to single-page with smart defaults)
**Researched:** 2026-03-25
**Confidence:** HIGH

## Executive Summary

**No new npm packages are required.** The existing infrastructure covers all requirements for consolidating an 8-step resume builder into a single-page smart defaults flow:

- **react-hook-form** `useFieldArray` handles dynamic field arrays across all sections
- **@dnd-kit** handles drag-and-drop reordering for auto-organize
- **zod** `.default()` provides smart defaults at the schema level
- **Redux Toolkit** coordinates cross-component state (section visibility, ordering)
- **React Query** debounced mutations handle auto-save/draft persistence

The primary work is **architectural refactoring** (one form vs eight step forms), not new libraries.

---

## Recommended Stack (Changes Only)

### New Backend Additions

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| (none) | — | Auto-save draft endpoint | Extend existing `ResumesService` with draft persistence method |

### New Client-Side Additions

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| lodash.debounce | (use existing or inline) | Debounce auto-save calls | Prevent excessive API calls during form changes; lodash may already be transitively available |

### Existing Stack (No Changes)

| Package | Current Version | Status | Notes |
|---------|----------------|--------|-------|
| react-hook-form | 7.71.2 | SUFFICIENT | `useFieldArray` for dynamic arrays; `watch()` for auto-save |
| zod | 4.3.6 | SUFFICIENT | Schema defaults + validation; `z.object({}).default({})` pattern |
| @hookform/resolvers | 5.2.2 | SUFFICIENT | zod integration already in use |
| @dnd-kit/core | 6.3.1 | SUFFICIENT | Drag-and-drop for auto-organize section |
| @dnd-kit/sortable | 10.0.0 | SUFFICIENT | Reorderable list items |
| Redux Toolkit | 2.11.2 | SUFFICIENT | Cross-section visibility/order state |
| React Query | 5.90.21 | SUFFICIENT | Draft auto-save mutations |
| React | 19.2.0 | SUFFICIENT | No version constraints |

---

## Stack Patterns by Variant

**If consolidating to single-page with persistent draft:**

- Use `useForm` + `useFieldArray` at page level
- Schema defaults pre-populate smart values
- `watch()` triggers debounced mutation to save draft
- Resume data loads into form via `defaultValues` or `reset()`

**If inline deselection (hide/show sections):**

- Each section has `visible: boolean` in form schema
- Toggle updates field value, not removal from array
- `remove()` only when user explicitly deletes a section

**If auto-organize (smart section ordering):**

- Use @dnd-kit `SortableContext` with existing @dnd-kit/core
- `onDragEnd` updates section `order` field
- Persist order as part of form submission

---

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| react-hook-form-persist | Adds dependency for simple debounce pattern | Custom `watch()` + debounce function |
| Formik | Deprecated; inferior DX vs react-hook-form | react-hook-form (already in codebase) |
| @hookform/error-message | Unnecessary indirection | Direct access: `errors.fieldName?.message` |
| react-beautiful-dnd | Deprecated, no React 18+ support | @dnd-kit (already in codebase) |
| react-sortable-hoc | No React 18+ support | @dnd-kit (already in codebase) |

---

## Integration Points

### Form Consolidation Pattern

```
8-Step Builder (current):
  Step 1: PersonalInfoStep → own useForm
  Step 2: ContactHeaderStep → own useForm
  Step 3: ExperienceStep → own useForm
  ...
  Step 8: ReviewExportStep → own useForm

Single-Page Builder (target):
  QuickSetupPage → single useForm
    ├── PersonalInfoSection (useFieldArray not needed, single object)
    ├── ContactHeaderSection (useFieldArray not needed, single object)
    ├── ExperienceSection (useFieldArray: multiple jobs, each with bullets)
    ├── ProjectsSection (useFieldArray)
    ├── SkillsSection (useFieldArray)
    ├── EducationSection (useFieldArray)
    └── OrganizeSection (dnd-kit SortableContext, visible toggles)
```

### Data Flow

1. **Initial Load**: Fetch user's existing profile data (bullets, skills, work history)
2. **Smart Defaults**: zod schema defaults fill missing fields
3. **User Edits**: `watch()` observes changes
4. **Auto-Save**: Debounced mutation persists draft to `resumes` table
5. **Final Submit**: Validate full form, persist final state

### API Endpoint Extension

```
PATCH /resumes/:id/draft
  Body: { sections: [...], header: {...}, selectedBullets: [...] }
  → Partial update, does not trigger PDF regeneration

POST /resumes/:id/finalize
  → Validates complete form, marks draft complete
```

---

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| react-hook-form ^7.71.2 | React ^19.2.0 | No issues |
| zod ^4.3.6 | @hookform/resolvers ^5.2.2 | Native integration |
| @dnd-kit ^10.0.0 | React ^19.2.0 | React 18+ required, supports 19 |
| Redux Toolkit ^2.11.2 | React ^19.2.0 | No breaking changes |
| React Query ^5.90.21 | React ^19.2.0 | tanstack-query, fully compatible |

---

## Sources

- **Resume Hub codebase** — `client/package.json` (existing dependencies)
- **Resume Hub codebase** — `ExperienceStep.tsx` (existing useFieldArray patterns)
- **Resume Hub codebase** — `OrganizeSectionsStep.tsx` (existing visibility/order toggles)
- **Resume Hub codebase** — `shared/src/resumes.schema.ts` (existing schema structure)
- **react-hook-form docs** — `useFieldArray` API (https://react-hook-form.com/api/usefieldarray)
- **@dnd-kit docs** — `SortableContext` for reordering (https://dndkit.com)

---

*Stack research for: Streamlined Builder Flow*
*Researched: 2026-03-25*
