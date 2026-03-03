# Phase 1: Reimagine Build Resume Page UX/UI to Make the Workflow Intuitive - Research

**Researched:** 2026-03-03
**Domain:** Resume Builder UX workflow architecture (React 19 + MUI 7)
**Confidence:** MEDIUM-HIGH

<user_constraints>
## User Constraints

### Locked Scope (from prompt + roadmap)
- Reimagine the Build Resume page UX/UI so the workflow is intuitive.
- This output must enable strong planning (not direct implementation yet).
- Roadmap has no explicit requirement IDs for this phase; practical requirement IDs must be derived.

### Planner Discretion Areas
- Choose the interaction model (guided steps vs improved split pane).
- Define component architecture and state boundaries for the redesigned page.
- Define test strategy and rollout sequencing.

### Out of Scope for This Phase
- Unrelated pages outside Build Resume flow.
- New AI writing/generation features (project-level constraint).
- Backend/domain model redesign unless required to support current Build Resume UX behavior.
</user_constraints>

## Summary

The current Build Resume page is feature-rich but cognitively dense: job targeting, Work History selection, Bullet selection, section ordering/visibility, preview, export, and save are shown in one surface. This creates high interaction complexity and fragile state coupling. Prior bug-fix phases (27-29) resolved tactical issues, but the core workflow is still difficult to reason about and hard to test.

Planning should treat this phase as a workflow architecture refactor with UX redesign, not just visual polish. The safest direction is progressive disclosure: guide users through clear stages while preserving all existing capabilities and API contracts.

**Primary recommendation:** Plan this phase around a guided 3-step workflow (`Select Content -> Organize Sections -> Review & Export`) backed by a single canonical client-side draft state, with strict parity checks between Preview and PDF and explicit regression coverage for selection independence.

<phase_requirements>
## Derived Phase Requirements

| ID | Requirement | Why It Matters | Research Support |
|----|-------------|----------------|------------------|
| BRUX-01 | User can complete resume build in a clear staged flow with progress visibility. | Reduces cognitive load from current all-at-once layout. | Current page combines many controls in one view (`client/src/features/resumes/components/ResumeBuilder.tsx`). |
| BRUX-02 | Existing capabilities remain intact: job targeting, bullet/work-history selection, section visibility/reorder, preview, export, save. | UX redesign cannot regress shipped v2.1 behavior. | Roadmap/state show these as completed and relied-on capabilities. |
| BRUX-03 | Selection logic is independent and predictable across Work History and Bullet selectors. | Prevents recurrence of Phase 28 coupling bug class. | Prior phase 28 summary documents cross-selector interference risk. |
| BRUX-04 | Preview and PDF render equivalent content and ordering for all sections. | Trust depends on what users see matching exported output. | Phase 29 established this as critical and previously broken. |
| BRUX-05 | Section visibility semantics are correct and consistent (global section vs job-level visibility). | Current coupling risk is confusing and brittle. | `sectionVisible` for Work History is currently tied to `Experience` visibility in ResumeBuilder line 388. |
| BRUX-06 | Save flow is resilient with actionable feedback (success + failure), and avoids silent data-loss states. | UX trust and completion rate depend on reliable persistence feedback. | Current secondary data load failures are console-only (`ResumeBuilder.tsx` lines 208-227). |
| BRUX-07 | Build Resume is usable on mobile and desktop without hidden critical actions. | Current route is globally accessible via nav and should remain practical on all breakpoints. | Existing responsive Grid layout already targets `xs` + `md`; redesign must preserve this. |
| BRUX-08 | Core workflow paths are test-covered (including Redux provider wiring and selector interactions). | Current ResumeBuilder test harness is broken and misses behavior-level guarantees. | `npm run test:run -- src/features/resumes/components/__tests__/ResumeBuilder.test.tsx` fails (10/10). |
</phase_requirements>

## Current State Snapshot

### What Exists and Works
- Route and page shell: `/resumes/build` (`client/src/App.tsx`, `client/src/pages/BuildResumePage.tsx`).
- Data integration: RTK Query for jobs/bullets/resumes; direct services for projects/skills/education/training/work-history.
- Section management: drag/drop, visibility toggles, preview modal, PDF export, save.
- Work History + bullet filtering parity fixes from phases 27-29 are present.

### Structural Problems to Account For in Planning
- Dense UI in one page increases user confusion and implementation risk.
- Selection and section logic are distributed across handlers, increasing regression surface.
- Inconsistent data-fetching patterns (RTK Query + manual fetch services) complicate loading/error UX.
- Legacy/duplicate resume builder components still exist in `client/src/components/resume/*` and can confuse future edits.

### Important Contract Gap
- Frontend sends section objects with `visible` (`client/src/services/resumes.ts` lines 15-20, 29-34, 41-46).
- Server `ResumeSectionDto` does not define `visible` (`server/src/resumes/resumes.dto.ts` lines 4-13).
- Global validation uses `whitelist: true` + `forbidNonWhitelisted: true` (`server/src/main.ts` lines 29-33).

**Planning implication:** include explicit decision whether to persist section visibility in API contract during this phase or isolate UX changes from persistence semantics.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard Here |
|---------|---------|---------|-------------------|
| React | 19.2.0 | UI composition/state | Existing app foundation. |
| MUI | 7.3.8 | Layout/forms/surfaces | Existing design system and component patterns. |
| Redux Toolkit + RTK Query | 2.11.2 | API + global app state | Existing API layer for jobs/bullets/resumes. |
| react-router-dom | 7.13.0 | Route + query-param entrypoints | Current Build Resume entry path. |
| @dnd-kit | core 6.3.1, sortable 10.0.0 | Reordering interactions | Existing section/order UX foundation. |
| @react-pdf/renderer | 4.3.2 | Export PDF | Existing output channel users depend on. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Vitest + Testing Library | 4.0.18 / 16.3.2 | Component behavior tests | For workflow regression and selector interactions. |
| TanStack Query | 5.90.21 | Existing query provider in app root | Keep current app provider pattern; avoid duplicate fetching architecture in-page. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Guided in-page workflow | Full multi-route wizard | Better URL state, but larger nav/routing migration and higher regression risk in one phase. |
| Existing MUI system | Custom design system rewrite | High cost and scope explosion; no need for Phase 1 goal. |
| @dnd-kit | Custom drag logic | Unnecessary complexity and accessibility risk. |

**Installation:** None required for planning baseline; stack already present.

## Architecture Patterns

### Recommended Project Structure (for implementation planning)

```
client/src/features/resumes/components/build-resume/
  BuildResumeShell.tsx          # orchestrates steps + top-level actions
  WorkflowStepper.tsx           # progress + step navigation
  ContentSelectionStep.tsx      # job, bullets, work history selections
  SectionOrganizationStep.tsx   # section ordering + visibility
  ReviewExportStep.tsx          # preview, export, final save actions
  StepFooterActions.tsx         # consistent next/back/save/preview controls
client/src/features/resumes/hooks/
  useResumeBuilderDraft.ts      # canonical draft state + reducers/selectors
client/src/features/resumes/utils/
  sectionMapping.ts             # stable mapping between draft state and API payload
```

### Pattern 1: Canonical Draft State
**What:** one draft object for all builder decisions.
**When to use:** always, to avoid cross-component state drift.
**Why:** current logic is split across local states and handlers; this previously produced selector coupling defects.

### Pattern 2: Progressive Disclosure Workflow
**What:** stage controls so users focus on one decision set at a time.
**When to use:** Build Resume main flow.
**Why:** current UI exposes too many decisions simultaneously.

### Pattern 3: Output Parity Guard
**What:** shared transformation utility feeds both Preview and PDF inputs.
**When to use:** before rendering either output.
**Why:** phase 29 showed parity regressions are costly and user-visible.

### Pattern 4: Explicit Async State for Secondary Data
**What:** loading/error states for projects/skills/education/training/work-history.
**When to use:** page initialization and retries.
**Why:** current fetch failure path logs to console only and can leave incomplete context silently.

### Anti-Patterns to Avoid
- Monolithic component expansion beyond current `ResumeBuilder.tsx` size.
- Hidden state coupling between sections (example class: Work History visibility tied to Experience visibility).
- Mixed data-fetching conventions without explicit rationale.
- UI-only reorder/visibility that users assume is persisted but is not clearly represented.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Stepper/progress UI | Custom wizard engine | MUI Stepper/controlled step state | Faster, consistent accessibility + styling. |
| Drag and drop | Manual pointer math | Existing @dnd-kit setup | Already integrated and proven. |
| API caching/fetch | Ad hoc fetch wrappers in component | RTK Query where endpoints exist; standardized service layer otherwise | Reduces state duplication and loading drift. |
| Preview/PDF data mapping | Duplicate mapping logic in each renderer | Shared section->render model mapper | Prevents parity regressions. |

**Key insight:** this phase should optimize workflow comprehension and reliability using existing primitives, not introduce new foundational libraries.

## Common Pitfalls

### Pitfall 1: Workflow Redesign Without State Boundary Redesign
- **What goes wrong:** UI looks better but old coupling bugs reappear.
- **Why:** state ownership remains fragmented.
- **How to avoid:** plan explicit canonical draft state + reducer/selectors before UI tasks.
- **Warning signs:** multiple handlers mutating overlapping arrays in different ways.

### Pitfall 2: Visibility Semantics Drift
- **What goes wrong:** toggling one section affects another unexpectedly.
- **Why:** implicit cross-section assumptions.
- **How to avoid:** define authoritative visibility rules per section type.
- **Warning signs:** selector props derived from unrelated section keys.

### Pitfall 3: Persisted Data Contract Mismatch
- **What goes wrong:** save failures or stripped fields due DTO mismatch.
- **Why:** frontend section shape and backend validation diverge.
- **How to avoid:** include API contract check as Wave 0 planning task.
- **Warning signs:** 400 errors with non-whitelisted properties during save/update.

### Pitfall 4: Preview/PDF Divergence After UX Refactor
- **What goes wrong:** preview appears correct but export differs.
- **Why:** separate render pipelines drift.
- **How to avoid:** enforce shared mapping utility + parity tests.
- **Warning signs:** bug reports where exported bullet content/order differs from preview.

### Pitfall 5: False Confidence from Superficial Tests
- **What goes wrong:** green-ish local confidence despite broken real harness.
- **Why:** tests focus on static render text and miss provider/context + interactions.
- **How to avoid:** fix wrapper setup first, then add behavior tests for step transitions and selection independence.
- **Warning signs:** full test file fails before assertions due missing providers.

## Code Examples

### Canonical Draft Model (planning target)
```typescript
interface ResumeBuilderDraft {
  metadata: { name: string; jobId?: string };
  selections: {
    bulletIds: string[];
    workHistoryBulletIds: string[];
  };
  sections: Array<{
    title: string;
    bulletIds: string[];
    visible: boolean;
    order: number;
  }>;
}
```

### Shared Output Mapper (planning target)
```typescript
function buildRenderModel(draft: ResumeBuilderDraft) {
  const visibleSections = draft.sections
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  return { visibleSections };
}
```

### Existing Contract Mismatch (must resolve in plan)
```typescript
// client allows visible
sections: Array<{ title: string; bulletIds: string[]; visible?: boolean }>

// server DTO currently allows only title + bulletIds
class ResumeSectionDto {
  title: string;
  bulletIds: string[];
}
```

## State of the Art (for this app context)

| Old Approach | Current Best Practice | Impact on This Phase |
|--------------|-----------------------|----------------------|
| Single dense editor with all controls visible | Progressive disclosure with persistent summary/progress | Lower cognitive load and clearer user intent per step. |
| Multiple ad hoc local states | Canonical draft + derived selectors | Fewer regressions when UX changes. |
| Separate render transforms per output | Shared mapping layer feeding Preview and PDF | Stronger output consistency guarantees. |

## Open Questions

1. **Should Build Resume remain a single-route page or become a route-based wizard?**
   - What we know: single-route minimizes migration risk.
   - What is unclear: whether deep-linking step state is needed now.
   - Recommendation: keep single route for Phase 1, use in-page guided steps.

2. **Do we persist section visibility in backend contract now?**
   - What we know: frontend models `visible`; server DTO omits it.
   - What is unclear: whether current saves are failing/stripping fields in production use.
   - Recommendation: include explicit contract decision as early planning task and test gate.

3. **Should Work History be represented as separate section or merged into Experience UX copy?**
   - What we know: both labels/semantics have existed across prior phases.
   - What is unclear: which terminology is clearest to users.
   - Recommendation: decide one canonical label in planning and apply consistently across step UI, preview, and PDF.

4. **How far should this phase go on IA/content design vs implementation refactor?**
   - What we know: phase goal is UX/UI reimagination.
   - What is unclear: expected fidelity (wireframe-only vs full implementation).
   - Recommendation: planning should define deliverable quality bar (wireframes + implementation + regression tests).

## Sources

### Primary (HIGH confidence)
- `.planning/ROADMAP.md` - Phase 1 definition and current roadmap placement.
- `.planning/STATE.md` - latest milestone state and phase additions.
- `client/src/pages/BuildResumePage.tsx` - current entry UX and page framing.
- `client/src/features/resumes/components/ResumeBuilder.tsx` - current workflow/state orchestration.
- `client/src/features/resumes/components/WorkHistorySelector.tsx` - work history interaction patterns.
- `client/src/features/resumes/components/ResumePreview.tsx` - preview output logic.
- `client/src/features/resumes/components/ResumePDF.tsx` - export output logic.
- `client/src/services/resumes.ts` + `server/src/resumes/resumes.dto.ts` + `server/src/main.ts` - API contract and validation behavior.

### Secondary (MEDIUM confidence)
- `.planning/milestones/v2.1-phases/27-*/27-RESEARCH.md`, `27-01-SUMMARY.md`
- `.planning/milestones/v2.1-phases/28-*/28-01-SUMMARY.md`
- `.planning/milestones/v2.1-phases/29-*/29-RESEARCH.md`, `29-01-SUMMARY.md`
- `.planning/codebase/CONCERNS.md` and `.planning/codebase/ARCHITECTURE.md`

### Notes on Missing Input
- `.planning/REQUIREMENTS.md` was requested but does not exist at repo root; milestone requirements were used as fallback context (`.planning/milestones/v2.1-REQUIREMENTS.md`).

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - directly verified in `client/package.json`, `server/package.json`.
- Architecture patterns: MEDIUM-HIGH - strongly grounded in current code and prior phase artifacts.
- Pitfalls: MEDIUM-HIGH - backed by known prior regressions and current contract/state observations.

**Research date:** 2026-03-03
**Valid until:** 2026-03-17 (2 weeks; UX decisions and codebase state may shift quickly)
