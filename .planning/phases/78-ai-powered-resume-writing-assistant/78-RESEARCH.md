# Phase 78: AI-Powered Resume Writing Assistant - Research

**Researched:** 2026-03-13
**Domain:** Local LLM integration, resume builder draft architecture, guarded AI UX
**Confidence:** HIGH

## Summary
Phase 78 should add a tightly scoped, user-invoked AI rewrite flow for individual resume bullets inside the existing builder. The current codebase already has the right product anchor points for job-aware guidance, but it does not yet have any generative AI transport or any draft-local text override model. That second gap is the critical architectural constraint: the builder stores selected bullet IDs, not editable draft copies, so accepting an AI rewrite without mutating the source library requires a new draft override layer in the frontend render/save path.

**Primary recommendation:** implement this phase in three waves:
1. Establish a shared AI contract plus a local Ollama-backed server service with strict structured-output validation and anti-fabrication prompts.
2. Add an authenticated resume-assistant API that accepts current draft context without requiring a saved resume record.
3. Extend the builder draft model with bullet text overrides, compare/edit/accept/revert UI, and targeted tests around credibility and reversibility.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- AI help lives inside the existing Resume Builder flow, not as a separate product area.
- Suggestions are always user-invoked.
- Initial scope is one bullet at a time.
- Job context should improve suggestions when present, but must remain optional.
- Users must compare original and rewrite directly.
- Suggested rewrites stay editable before acceptance.
- Accepting a suggestion updates the current resume draft, not the source bullet library.
- Original content must remain easy to restore during the session.
- The assistant must never invent metrics, scope, outcomes, or achievements.
- Each suggestion must include a short explanation of what improved.
- Low-confidence cases should ask for missing evidence instead of forcing a rewrite.

### Claude's Discretion
- Exact builder-local entry point and control styling.
- Whether the job-analysis flow offers a handoff into the builder AI action.
- Exact copy distinguishing general vs job-tailored rewrites.

### Deferred Ideas
- Batch rewrite flows.
- Whole-section or whole-resume generation.
- Auto-generation on open or on every change.
- Multiple variants by default.
- Automatic write-back into the bullet library.
</user_constraints>

<phase_requirements>
## Proposed Phase Requirements

| ID | Description | Why it matters |
|----|-------------|----------------|
| AI-01 | User can request a rewrite for one selected bullet from inside the builder. | Matches the phase boundary and user-invoked constraint. |
| AI-02 | Server can call a configurable local Ollama model and return a validated structured result. | Avoids API cost and keeps transport predictable. |
| AI-03 | Assistant responses preserve trust by either returning a grounded rewrite plus rationale or a missing-evidence response. | Enforces the non-fabrication rule. |
| AI-04 | Accepting a rewrite updates only the in-progress builder draft and remains reversible during the session. | Required by context and blocked by the current ID-only draft model. |
| AI-05 | The feature works for unsaved builder drafts and optionally uses target-job context when available. | Current builder can create resumes before persistence; route design must honor that. |
| AI-06 | Automated tests cover contract validation, API behavior, reducer/render override behavior, and core UI interactions. | Needed for safe execution in a feature that crosses client/server boundaries. |
</phase_requirements>

## Existing Code Signals

### Strong Reuse Candidates
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`
  Owns builder state, dialogs, save behavior, job selection, and preview wiring.
- `client/src/features/resumes/components/build-resume/TailoringPanel.tsx`
  Already presents job-aware guidance inside a builder-local drawer.
- `client/src/features/resumes/redux/builderSlice.ts`
  Central reducer for draft state and the right place to add draft-local rewrite overrides/history.
- `client/src/features/resumes/utils/resumeRenderModel.ts`
  Currently maps bullet IDs to rendered bullets; it will need override support to render accepted AI text.
- `client/src/features/resumes/utils/sectionMapping.ts`
  Controls what is persisted to the resume API; execution must decide whether overrides are excluded from persistence for now or sent as explicit draft-only metadata.
- `server/src/analysis/job-analysis-orchestrator.service.ts`
  Shows the existing pattern for assembling job + profile context server-side.
- `server/src/jobs/jobs.controller.ts`
  Already exposes authenticated job analysis, which makes job-aware prompting a familiar product pattern.

### Planning-Critical Gap
- The builder draft stores `bulletIds`, `skillIds`, and `projectIds`, but not editable text copies.
- `buildResumeRenderModel()` resolves bullets directly from the library data set.
- Accepting a rewrite into the draft without mutating the library is impossible until the draft gains an override layer such as `bulletOverrides: Record<string, DraftBulletOverride>`.

## Recommended Architecture

### 1. Shared AI contract
Add a shared schema module, for example `shared/src/ai-resume-assistant.schema.ts`, that defines:
- request payload for a single-bullet rewrite
- optional job context
- optional resume draft context
- structured success response with `originalText`, `suggestedText`, `rationale[]`, `confidence`
- structured refusal / missing-evidence response with `reason`, `missingDetails[]`

Use Zod so server and client share one strict response contract.

### 2. Local Ollama service boundary
Create a dedicated server AI service that:
- reads `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, and timeout config from environment
- sends prompts through Node's built-in `fetch`
- requests JSON-only output
- validates model output against the shared schema before returning it
- normalizes low-confidence or malformed output into a safe failure

Keep the Ollama integration behind a small service boundary so later hosted models can swap in without rewriting the controller logic.

### 3. Resume-assistant API design
Do not require a persisted resume ID for rewrite generation. The builder can operate before the first save, so the request should accept current draft context directly.

Recommended route shape:
- `POST /resumes/ai/bullet-rewrite`

Request should include:
- source bullet ID
- original bullet text
- optional resume name / current draft metadata
- optional job ID or job summary
- optional nearby selected bullets or section title only if needed for tone consistency

This keeps the phase aligned with draft-first behavior and avoids forcing premature persistence.

### 4. Draft-local override model
Add a draft-only state layer that stores accepted or edited rewrites without touching the bullet library. Minimum recommended shape:

```ts
interface DraftBulletOverride {
  bulletId: string;
  originalText: string;
  rewrittenText: string;
  rationale: string[];
  source: 'ai';
}
```

Then:
- reducer actions create/update/remove overrides
- render model prefers override text when present
- revert removes the override and falls back to library text
- save behavior remains unchanged unless execution explicitly introduces persisted override support

### 5. UI pattern
Best fit is a builder-local action on bullet rows in the Experience step and/or Tailoring Panel.

Recommended flow:
1. User clicks `Improve with AI`.
2. Client opens compare modal or drawer.
3. Backend returns either a rewrite or a missing-evidence response.
4. User edits the rewrite inline if desired.
5. `Accept` stores a draft override.
6. `Revert` removes the override.

Avoid auto-running on panel open and avoid hiding the original text.

## Standard Stack

| Layer | Recommendation | Notes |
|------|----------------|-------|
| Shared contracts | `zod` in `shared/src` | Already used across the repo. |
| Server config | `@nestjs/config` | Already global in `AppModule`. |
| LLM transport | native `fetch` from Node runtime | No extra HTTP client needed. |
| Client transport | existing RTK Query or service-layer fetch pattern | Prefer RTK Query if caching/error states help the UI. |
| State | existing Redux builder slice | Best place for draft-local overrides and revert history. |
| UI | MUI dialog/drawer + existing builder patterns | Keeps the experience consistent with current builder modals. |

## Common Pitfalls

### Pitfall 1: Mutating the source bullet library
If execution writes accepted AI text into the bullet library, it violates the locked decision and creates hard-to-reverse side effects.

### Pitfall 2: Requiring a saved resume before rewrite
The builder supports create-before-save flows. A route that requires a resume ID would block valid user paths.

### Pitfall 3: Letting the model return free-form text
Unstructured output will create brittle parsing and weak safety. Require strict JSON and validate it.

### Pitfall 4: Prompting with weak trust rails
Without explicit refusal behavior, the model may invent metrics. The prompt must instruct the model to preserve claims and ask for missing evidence instead.

### Pitfall 5: Forgetting render-path override support
Reducer-only override storage is not enough. Preview/export rendering must also prefer override text or the accepted rewrite will appear lost.

## Suggested Prompt Contract

The system prompt should explicitly require:
- preserve factual claims only
- no invented metrics, team size, scope, or outcomes
- prefer concise ATS-friendly language
- explain what changed
- if evidence is insufficient, return `needs_more_detail` with requested details instead of rewriting aggressively

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest + Jest |
| Config file | `client/vitest.config.ts`, `server/jest` defaults |
| Quick run command | `npm run test:run --prefix client -- src/features/resumes/components/build-resume/__tests__/TailoringPanel.test.tsx --run` |
| Full suite command | `npm run lint:ci && npm run test:ci` |
| Estimated runtime | ~60 seconds |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| AI-01 | Builder exposes a user-invoked rewrite affordance for one bullet | Component | `npm run test:run --prefix client -- src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.test.tsx --run` | ✅ |
| AI-02 | Ollama client/service validates and normalizes structured output | Unit | `cd server && npm test -- --runInBand --runTestsByPath src/ai/__tests__/ollama-resume-writer.service.spec.ts` | ❌ Wave 0 |
| AI-03 | API returns rewrite or missing-evidence response without fabricated fields | Controller/service | `cd server && npm test -- --runInBand --runTestsByPath src/resumes/__tests__/resume-ai.controller.spec.ts src/resumes/__tests__/resume-ai.service.spec.ts` | ❌ Wave 0 |
| AI-04 | Draft override acceptance and revert affect render output without mutating source bullets | Reducer/integration | `npm run test:run --prefix client -- src/features/resumes/redux/__tests__/builderSlice.ai.test.ts src/features/resumes/utils/__tests__/resumeRenderModel.ai.test.ts --run` | ❌ Wave 0 |
| AI-05 | Unsaved draft flow can request rewrite with optional job context | Client integration | `npm run test:run --prefix client -- src/features/resumes/components/build-resume/__tests__/AiRewriteDialog.test.tsx --run` | ❌ Wave 0 |

## Sources

### Primary (HIGH confidence)
- Local codebase architecture in `BuildResumeWorkflow`, `TailoringPanel`, `builderSlice`, `resumeRenderModel`, `sectionMapping`, and server jobs/analysis modules.
- Existing repo stack choices: NestJS, ConfigModule, shared Zod contracts, RTK Query, Redux builder state.

## Metadata

**Research date:** 2026-03-13
**Valid until:** 2026-06-13
