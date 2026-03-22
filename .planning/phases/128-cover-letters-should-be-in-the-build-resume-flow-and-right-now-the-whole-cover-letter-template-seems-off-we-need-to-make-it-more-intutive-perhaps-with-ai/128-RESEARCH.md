# Phase 128: Cover Letter Integration Into Build Resume Flow - Research

**Researched:** 2026-03-22
**Domain:** Resume builder workflow integration, cover letter authoring UX, draft/persistence boundaries
**Confidence:** HIGH

## Summary

Phase 128 is primarily a frontend workflow integration phase, but it has one planning-critical boundary: the resume builder currently persists only `Resume` data, while cover letters are separate `CoverLetterTemplate` entities linked only through `Application.coverLetterId`. That means "add a cover letter step" is easy at the UI layer, but "make it survive reloads and/or attach to the final application" is not automatically solved by the current builder architecture.

**Primary recommendation:** add a new builder step, `cover-letter`, between `education` and `review-export`, implemented as a builder-specific step component rather than reusing `TemplateFormDialog` directly. Reuse existing cover letter data types, template RTK hooks, placeholder substitution utilities, and job keyword data, but extract shared editor/preview logic so the builder can provide job-aware guidance, optional skip behavior, and live preview without being constrained by the template-library dialog UX.

**Most important planning call:** keep Phase 128 scoped to template selection/authoring inside the builder and saving through existing cover-letter template endpoints. Do not extend the `Resume` schema in this phase unless the plan explicitly chooses to support draft restoration across full page reloads. Also do not promise automatic application linking unless the phase adds `applicationId` context to the builder route, which it does not have today.

---

## User Constraints (from CONTEXT.md)

### Locked Decisions
- New dedicated step in `BuildResumeWorkflow`, not a side panel and not a separate route
- Step is placed last, immediately before `Review & Export`
- Cover letter is optional and skippable via checkbox or equivalent explicit opt-out
- Structured block model stays the same: `salutation`, `opening`, `body[]`, `closing`, `signature`
- Guidance should use job-linked keyword prompts, but Phase 128 does **not** generate full AI drafts
- Example letters by category should calibrate expectations
- User starts from an existing cover letter template from their library

### Deferred / Out of Scope
- AI "write a draft" belongs to Phase 129
- Replacing the structured cover letter content model is out of scope

### Planning-Relevant Implication
- Because AI generation is deferred, any "AI-ish" help in Phase 128 should be extraction, ranking, highlighting, or prompting only. The plan should reject work that synthesizes new prose automatically.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| Not yet mapped | Workflow adds optional cover letter step to builder | Strong support from existing builder step architecture |
| Not yet mapped | Cover letter authoring becomes more intuitive in builder context | Supported by existing cover-letter editor + job context + keyword data |
| Not yet mapped | Guidance uses job-linked prompts, not generation | Supported by `job.keywords`, `job.jobDescription`, and existing tailoring logic |

**Important gap:** `.planning/REQUIREMENTS.md` does not yet map Phase 128 to a formal requirement. Planning should either add explicit requirement IDs for builder-integrated cover letters or clearly mark this as a workflow enhancement phase with acceptance criteria in `PLAN.md`.

## Standard Stack

No new package is required. The phase should stay inside the project's current stack.

| Library / Module | Purpose | Why It Fits |
|------------------|---------|-------------|
| React + TypeScript | New builder step and local state composition | Already used throughout builder and cover-letter features |
| MUI | Step UI, optional toggle, alerts, cards, preview dialog | Builder and cover-letter flows already use MUI |
| RTK Query `coverLetterTemplatesApi` | Load/create/update cover letter templates | Existing CRUD path for cover letters |
| `react-hook-form` + `zod` | Builder-specific editing form if needed | Already used by `TemplateFormDialog` |
| Existing cover-letter utilities | Placeholder substitution and missing-field validation | Already implemented and tested |
| Existing job context (`jobsApi`, `draft.metadata.jobId`) | Keyword prompt source | Builder already hydrates a selected job |
| Existing tailoring logic (`TailoringPanel`, `analyzeJobMatch`, `analyzeResumeDraft`) | Pattern for "job-aware guidance without generation" | Already solves a similar problem for resume tailoring |

## Architecture Patterns

### Recommended Project Structure

```text
client/src/features/resumes/components/build-resume/
├── BuildResumeWorkflow.tsx                  # insert new step
├── types.ts                                 # add new stage and optional draft state if chosen
└── steps/
    └── CoverLetterStep.tsx                  # new builder-specific step

client/src/features/coverLetters/
├── components/
│   ├── TemplateFormDialog.tsx               # likely refactor to extract shared form pieces
│   ├── TemplateContentEditor.tsx            # reusable structured editor
│   └── CoverLetterPreviewModal.tsx          # likely refactor to share generic preview renderer
├── coverLetterTemplatesApi.ts               # existing CRUD hooks
└── types/coverLetter.d.ts                   # existing content/template types
```

### Pattern 1: Builder Step Insertion Through Existing Stage Pipeline

The builder is driven by:
- `RESUME_BUILDER_STAGES` in `types.ts`
- local `STAGES` metadata in `BuildResumeWorkflow.tsx`
- `builderSlice` next/previous step reducers
- tests that assert the current 7-step flow

The cover-letter step should be added by extending that established pipeline, not by creating special-case navigation.

**Recommended stage order:**
1. `personal-info`
2. `contact-header`
3. `experience`
4. `projects`
5. `skills`
6. `education`
7. `cover-letter`
8. `review-export`

### Pattern 2: Builder-Specific Cover Letter UX, Shared Cover Letter Internals

`TemplateFormDialog` is not a good direct embed in the builder because it is library-centric:
- it forces template name/category at the top of the interaction
- it has no job-aware prompting
- it has no builder-specific skip behavior
- it frames the task as "create template" instead of "finish this application package"

The correct pattern is:
- keep shared content primitives (`CoverLetterContent`, `TemplateContentEditor`, validation schema/default content)
- build a new `CoverLetterStep` around those primitives
- let the builder step handle:
  - optional/skip state
  - source-template selection
  - job-linked keyword guidance
  - example-letter cards by category
  - preview
  - save-as-new / update-existing decisions

### Pattern 3: Reuse Job-Aware Guidance Patterns From TailoringPanel

The builder already has job context and an established "show me what matters for this job" pattern:
- selected job comes from `draft.metadata.jobId`
- jobs include `keywords?: KeywordMatch[]` and `jobDescription?`
- `TailoringPanel` already distinguishes matched keywords, missing keywords, and actionable suggestions

Phase 128 should reuse this mindset for cover letters:
- "emphasize these themes from the job description"
- "connect your selected resume evidence to these keywords"
- "consider addressing these missing themes in the letter"

That is enough to satisfy Phase 128's guidance requirement without slipping into Phase 129 draft generation.

### Pattern 4: Preview Logic Should Be Generalized, Not Reimplemented

`CoverLetterPreviewModal` currently expects:
- `application`
- `coverLetterTemplate`

That is too narrow for the builder, because the builder has:
- `selectedJob`
- optional `hiringManager` fallback is usually absent
- edited content that may not yet exist as a saved template

Do not fork preview logic. Instead, extract or adapt a generic preview renderer that accepts:
- `content: CoverLetterContent`
- `personalizationValues: { company; jobTitle; hiringManager }`
- optional `templateName`
- optional `allowDownload`

Then:
- `ApplicationList` can keep using it through `CoverLetterPreviewModal`
- `CoverLetterStep` can use the same renderer with builder-sourced personalization

## Recommended Implementation Shape

### Step UI Flow

Recommended flow inside `CoverLetterStep`:
1. Show an optional toggle or checkbox such as `Include a cover letter for this job`
2. If unchecked:
   - collapse the editor
   - show short explanatory copy
   - allow `Next`
3. If checked:
   - require a selected job before enabling job-aware guidance
   - show template picker from `useGetCoverLetterTemplatesQuery()`
   - hydrate editable structured content from the chosen template
   - show keyword guidance derived from the selected job
   - show category examples as helper cards
   - show live preview
   - save via existing create/update mutations

### Suggested Local State Shape

If planner wants in-builder state for navigation between steps, a minimal shape like this is sufficient:

```ts
interface ResumeBuilderCoverLetterDraft {
  enabled: boolean;
  sourceTemplateId?: string | null;
  selectedTemplateId?: string | null;
  content: CoverLetterContent;
  category?: string;
  name?: string;
  dirty: boolean;
}
```

**Recommendation:** use builder draft state for intra-session navigation only, then persist through `coverLetterTemplatesApi` when the user saves. Do not add this to shared resume schemas unless the plan explicitly wants full reload restoration.

### Save Semantics Recommendation

There are two viable save behaviors. The plan should choose one explicitly:

1. **Safer default:** selecting a template creates a working copy in the step, and saving produces a new or cloned template.
2. **Riskier default:** editing modifies the existing selected template directly.

**Recommendation:** prefer save-as-new/clone semantics in the builder. Users entering from the builder are optimizing for one job, and silent mutation of a library template is likely surprising.

## Data and Persistence Reality

### What Exists Today

- `ResumeBuilderDraft` persists only resume-oriented fields
- `mapDraftToResumePayload()` only serializes resume data
- `CreateResumeSchema` / `UpdateResumeSchema` in `shared/src/resumes.schema.ts` do not include any cover-letter fields
- `Application.coverLetterId` exists, but `BuildResumePage` only receives `job` and `resume` query params, not `application`
- cover letters already persist through `coverLetterTemplatesApi`

### Practical Consequence

If Phase 128 stays within current architecture:
- the builder can create/select/edit cover letter templates
- the builder cannot automatically save cover-letter draft state as part of the resume
- the builder cannot automatically link the saved cover letter to an application unless new application context is introduced

### Recommended Scope Boundary

For clean planning, Phase 128 should explicitly do **one** of these:

1. **Preferred:** integrate cover-letter authoring into the builder, save through cover-letter template APIs, and leave application linking out of scope.
2. **Bigger scope:** also extend route/context so the builder knows an `applicationId` and can update `Application.coverLetterId`.
3. **Largest scope:** also extend resume/draft persistence to store unsaved builder-in-progress cover letter state.

**Recommendation:** choose option 1 for Phase 128. Options 2 and 3 are legitimate future follow-ups, but they materially enlarge the phase.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Cover letter CRUD | New bespoke fetch layer in builder | `coverLetterTemplatesApi` hooks | Already owns template lifecycle and cache invalidation |
| Placeholder preview | New string replacement logic in builder | `substitutePlaceholders` + `detectUnfilledPlaceholders` | Existing behavior already matches cover-letter rules |
| Job guidance heuristics | New mini-AI or arbitrary scoring system | Existing `job.keywords`, `job.jobDescription`, and tailoring-analysis patterns | Keeps Phase 128 non-generative and consistent |
| Full-screen modal authoring | Embedding `TemplateFormDialog` unchanged | Shared editor primitives + new `CoverLetterStep` shell | Current dialog is the wrong UX container |
| Application-specific preview model | Passing fake `Application` objects around builder | Generic preview props / renderer | Avoids leaky coupling and test friction |

## Common Pitfalls

### Pitfall 1: Planning the step without deciding persistence behavior
**What goes wrong:** implementation starts on the UI, then gets blocked when someone expects the cover letter to survive refreshes or appear on an application automatically.

**Why it happens:** the builder's save pipeline is resume-only, while cover letters are stored elsewhere.

**How to avoid:** make persistence expectations explicit in the plan. If Phase 128 does not add draft persistence or application linking, say so in acceptance criteria.

### Pitfall 2: Reusing `TemplateFormDialog` too literally
**What goes wrong:** the integrated step feels like a modal stuffed inside the builder, still optimized for managing a template library instead of finishing a job package.

**Why it happens:** `TemplateFormDialog` asks for template metadata first and has no job-linked guidance.

**How to avoid:** extract shared form/editor pieces and build a dedicated step experience around them.

### Pitfall 3: Forgetting the builder depends on a selected job for quality guidance
**What goes wrong:** the step renders, but keyword prompts and preview substitutions are weak or empty when no job is selected.

**Why it happens:** `BuildResumePage` can be opened without a `job` query param, and builder jobs are optional in current resume flow.

**How to avoid:** define explicit behavior:
- either require job selection before enabling cover letter authoring
- or allow authoring with reduced guidance and clear empty-state messaging

**Recommendation:** require a selected job for the "guided" experience.

### Pitfall 4: Editing an existing template mutates the user's reusable library unexpectedly
**What goes wrong:** a user tunes one template for a specific job and accidentally changes the base template they wanted to keep generic.

**Why it happens:** existing update mutation semantics are global to that template entity.

**How to avoid:** prefer clone/save-as-new semantics when entering the builder from a selected template.

### Pitfall 5: Builder preview tries to depend on `Application`
**What goes wrong:** implementation creates fake application objects or duplicates preview logic.

**Why it happens:** current preview component is coupled to `Application`.

**How to avoid:** refactor preview rendering into a generic component or helper before adding builder integration.

### Pitfall 6: Tests break broadly because the stage enum changes
**What goes wrong:** builder tests, mocked step components, and step-count assertions fail after adding one new stage.

**Why it happens:** the builder test suite has many mocks and assumptions tied to the current 7-stage order.

**How to avoid:** plan for test updates wherever `review-export` is assumed to be the last step or total step count is asserted.

## Code Examples

### Builder Stage Extension

```ts
export const RESUME_BUILDER_STAGES = [
  'personal-info',
  'contact-header',
  'experience',
  'projects',
  'skills',
  'education',
  'cover-letter',
  'review-export',
] as const;
```

### Generic Preview Contract

```ts
interface CoverLetterPreviewData {
  content: CoverLetterContent;
  personalizationValues: {
    company: string;
    jobTitle: string;
    hiringManager?: string;
  };
  title?: string;
}
```

### Builder-Side Personalization Source

```ts
const personalizationValues = {
  company: selectedJob?.company ?? '',
  jobTitle: selectedJob?.title ?? '',
  hiringManager: '',
};
```

### Keyword Prompt Strategy

```ts
const promptKeywords = (selectedJob?.keywords ?? [])
  .slice(0, 5)
  .map((keyword) => keyword.canonicalId);
```

This is intentionally simple and non-generative. If the plan wants higher-quality prompts, it should still stay in the "highlight and suggest" lane, not "write the paragraph for the user."

## Open Questions That Matter For Planning

1. **Should edits to a chosen template update that template or produce a new job-specific template?**
   - Recommendation: default to save-as-new/clone semantics.

2. **Is full page refresh persistence required for unsaved cover-letter edits inside the builder?**
   - Recommendation: not in Phase 128 unless planner explicitly expands schema/persistence scope.

3. **Should the step be available when no job is selected?**
   - Recommendation: make job selection the prerequisite for the guided experience.

4. **Should Phase 128 link the finished cover letter to an application automatically?**
   - Recommendation: no, unless the builder route receives `applicationId` and the phase intentionally includes application update work.

5. **Are example letters static product copy or data-backed templates?**
   - Recommendation: static UI examples by category are enough for this phase.

## Validation Architecture

### Full Required Commands

Per project instructions, phase completion should still run:

```bash
npm run lint:ci
npm run test:ci
```

### Fast Feedback Commands During Implementation

Use targeted client tests while building, then run the full required commands:

```bash
cd client && npm run test:run -- BuildResumeWorkflow
cd client && npm run test:run -- CoverLetterPreviewModal
cd client && npm run test:run -- TemplateFormDialog
cd client && npm run test:run -- ApplicationList
```

### Suggested Requirement-to-Test Map

| Behavior | Test Type | Likely Test File(s) |
|----------|-----------|---------------------|
| New cover-letter step appears in builder flow and step count updates | unit/integration | `BuildResumeWorkflow.test.tsx`, `BuildResumeWorkflow.job-context.test.tsx` |
| Optional skip state allows continuing without authoring a cover letter | unit/integration | new `CoverLetterStep.test.tsx` |
| Template list loads and selecting one hydrates block content | unit/integration | new `CoverLetterStep.test.tsx` |
| Job-linked keyword prompts render from selected job context | unit/integration | new `CoverLetterStep.test.tsx` |
| Preview uses builder personalization values and flags missing placeholders | unit | refactored preview tests, existing `CoverLetterPreviewModal.test.tsx` or new generic preview test |
| Saving creates or updates a cover letter template through existing API hooks | unit | new `CoverLetterStep.test.tsx` |
| Builder navigation still works after adding the extra stage | unit/integration | `BuildResumeWorkflow.test.tsx`, `BuildResumeWorkflow.a11y.test.tsx` |

### Wave 0 Test Gaps

- There is no obvious existing `ApplicationForm` test to lean on for this work.
- `TemplateFormDialog.test.tsx` is currently very thin and mostly scaffolded.
- Most of the validation burden for Phase 128 will therefore land in new builder-step tests and updated builder workflow tests.

### Recommended Verification Sequence

1. Update builder stage tests first so the new step order is intentional.
2. Add focused tests for the new `CoverLetterStep`.
3. Refactor preview/editor sharing only once tests cover current behavior.
4. Finish with `npm run lint:ci` and `npm run test:ci` from repo root.

## Sources

### Primary (HIGH confidence)
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`
- `client/src/features/resumes/components/build-resume/types.ts`
- `client/src/features/resumes/redux/builderSlice.ts`
- `client/src/features/resumes/hooks/useResumeBuilderDraft.ts`
- `client/src/features/resumes/hooks/useResumeBuilder.ts`
- `client/src/features/resumes/utils/workflowUtils.ts`
- `client/src/features/resumes/utils/sectionMapping.ts`
- `client/src/features/coverLetters/components/TemplateFormDialog.tsx`
- `client/src/features/coverLetters/components/TemplateContentEditor.tsx`
- `client/src/features/coverLetters/components/CoverLetterPreviewModal.tsx`
- `client/src/features/coverLetters/coverLetterTemplatesApi.ts`
- `client/src/features/coverLetters/types/coverLetter.d.ts`
- `client/src/features/coverLetters/utils/substitutePlaceholders.ts`
- `client/src/features/coverLetters/utils/detectUnfilledPlaceholders.ts`
- `client/src/services/jobs.ts`
- `client/src/services/applications.ts`
- `shared/src/resumes.schema.ts`

### Secondary (HIGH confidence)
- `.planning/phases/128-cover-letters-should-be-in-the-build-resume-flow-and-right-now-the-whole-cover-letter-template-seems-off-we-need-to-make-it-more-intutive-perhaps-with-ai/128-CONTEXT.md`
- `.planning/REQUIREMENTS.md`
- `.planning/STATE.md`
- `.planning/phases/122-application-integration/122-RESEARCH.md`
- `.planning/phases/125-preview/125-RESEARCH.md`

### Confidence Notes
- Workflow integration details are high confidence because the builder step architecture is explicit and local.
- Preview/editor reuse strategy is high confidence because current coupling points are clear.
- Persistence scope advice is high confidence as an architectural inference from existing schemas and route inputs.
- Any requirement ID mapping for Phase 128 is lower confidence because requirements have not yet been formalized for this phase.
