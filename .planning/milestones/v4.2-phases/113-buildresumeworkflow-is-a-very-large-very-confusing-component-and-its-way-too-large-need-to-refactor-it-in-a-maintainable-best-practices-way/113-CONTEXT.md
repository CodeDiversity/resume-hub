# Phase 113: BuildResumeWorkFlow Refactor - Context

**Gathered:** 2026-03-20
**Status:** Ready for planning

<domain>
## Phase Boundary

Refactor `BuildResumeWorkflow.tsx` (1100 lines) into smaller, focused components while maintaining all existing functionality. This is a structural/code organization refactor — no user-facing behavior changes.

**Deliverables:**
- Extract utilities to separate files
- Extract focused hooks for dialog/modal state and handlers
- Extract step rendering logic
- Maintain incremental migration path (app works throughout)
- All existing tests pass

</domain>

<decisions>
## Implementation Decisions

### Extraction Order
1. **Utilities first** — Pure functions (validation, mapping, merging) have no React dependencies, easiest to extract and test
2. **Hooks next** — Extract dialog state + handlers into focused hooks (useBulletDialog, useSkillDialog, useAiRewrite)
3. **Step rendering** — Extract the conditional step rendering once handlers are organized
4. **Handlers last** — Handler functions that depend on extracted state

### State Architecture
- **Hybrid approach** — Centralized draft state via existing hooks (useResumeBuilderDraft, useResumeBuilder), distributed dialog state to focused hooks
- `draft` state stays accessible via existing hooks
- Dialog state (isOpen, isDirty, formInitialTags) moves to custom hooks
- Handlers co-locate with their state in hooks

### Migration Approach
- **Incremental extraction** — Extract one piece at a time, keeping the app working throughout
- Test after each extraction
- No big-bang rewrite — lower risk
- Parallel files not needed — rewriting in place is fine with incremental approach

### File Organization
- **Follow existing patterns** — Match current codebase structure
- `steps/` folder already exists for step components
- `utils/` subfolder for pure functions (new)
- Hooks can be flat in `build-resume/` alongside existing hooks (`useBuilderUrlSync.ts`, `useResumeBuilder.ts`, `useResumeBuilderDraft.ts`)
- Major UI pieces (AiRewriteDialog, TailoringPanel) stay flat

### What NOT to Change
- Component props interface (resume?, initialJobId?, onSaved?)
- Step navigation flow (STAGES array, step progression logic)
- Hook contracts (useResumeBuilderDraft, useResumeBuilder)
- Existing test files

</decisions>

<code_context>
## Existing Code Insights

### Current Structure
```
build-resume/
  AiRewriteDialog.tsx         # Already separate
  BuildResumeWorkflow.tsx     # 1100 lines - MAIN TARGET
  ResumePdfPreviewPane.tsx
  ResumeStyleControls.tsx
  StepFooterActions.tsx
  steps/
    ContactHeaderStep.tsx
    EducationStep.tsx
    ExperienceStep.tsx
    OrganizeSectionsStep.tsx
    PersonalInfoStep.tsx
    ProjectsStep.tsx
    ReviewExportStep.tsx
    SkillsStep.tsx
  TailoringPanel.tsx
  TemplateGallery.tsx
  TemplatePreview.tsx
  types.ts
  WorkflowProgressRail.tsx
  hooks/
    useBuilderUrlSync.ts
    useResumeBuilder.ts
    useResumeBuilderDraft.ts
```

### What Can Be Extracted
1. **Utilities (~260 lines)** — Lines 44-305:
   - Validation: `isValidHexColor`, `isValidTemplateId`, `isValidFontFamily`
   - Config: `normalizeTemplateConfig`
   - Mapping: `toInitialSections`, `toInitialWorkHistoryBulletIds`, `toInitialSkillIds`, `toInitialProjectIds`
   - Merging: `mergeWorkHistoryBulletsIntoSections`, `mergeSkillsIntoSections`, `mergeProjectsIntoSections`
   - Init: `toInitialDraft`

2. **Dialog state + handlers (~100+ lines)** — Local state + handlers for:
   - Bullet creation dialog
   - Skill creation dialog
   - Discard confirmation dialog
   - AI rewrite dialog (already separate, but hooks in main component)

3. **Step rendering (~80 lines)** — Lines 916-999:
   - Conditional rendering based on `draft.currentStep`
   - Props passed to each step component

4. **Effects (~120 lines)** — Lines 400-525:
   - Profile auto-population effect
   - Job keyword auto-match effect

### Established Patterns
- Hooks in `build-resume/hooks/` directory
- Steps in `build-resume/steps/` directory
- Component files are single-purpose (one component per file)
- Props interfaces defined in `types.ts`

### Integration Points
- Parent: `BuildResumePage.tsx` passes resume, initialJobId, onSaved props
- Children: Step components receive specific props per step
- Hooks: `useResumeBuilderDraft`, `useResumeBuilder`, `useBuilderUrlSync` already exist

</code_context>

<specifics>
## Specific Ideas

- No specific code examples cited
- User wants maintainable, best-practices approach
- Primary pain point: component is "very large, very confusing"
- Goal is improved maintainability for future development

</specifics>

<deferred>
## Deferred Ideas

- None — discussion stayed within refactoring scope

</deferred>

---

*Phase: 113-buildresumeworkflow-is-a-very-large-very-confusing-component-and-its-way-too-large-need-to-refactor-it-in-a-maintainable-best-practices-way*
*Context gathered: 2026-03-20*
