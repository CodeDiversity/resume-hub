# Phase 78: AI-Powered Resume Writing Assistant - Research

**Researched:** 2026-03-13
**Domain:** Resume Builder, Local LLM Integration, Draft Safety
**Confidence:** HIGH

## Summary
Phase 78 should add a builder-local AI writing assistant that rewrites one bullet at a time, shows a compare/edit/apply flow, and preserves trust by refusing to invent metrics or achievements. The existing codebase already has strong ingredients for this: authenticated NestJS APIs, shared Zod contracts, builder-local draft state, job-aware tailoring context, and suggestion-card UI patterns. The missing pieces are a local-model provider abstraction, a backend orchestration endpoint for guarded bullet rewrites, and a draft-local override model so accepted AI output changes the current resume draft without overwriting the bullet library.

**Primary recommendation:** split the phase exactly along the roadmap waves:
- Wave 1: shared AI contract + server provider abstraction for Ollama + prompt guardrails
- Wave 2: authenticated backend rewrite endpoint that assembles bullet/job context and returns structured suggestions
- Wave 3: builder-local UI and state for request, compare, edit, apply, and revert

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- AI help lives inside the existing Resume Builder, not as a new standalone product area.
- Suggestions are user-invoked, never auto-generated on open or on every edit.
- Initial scope is one bullet at a time.
- Target-job context should improve suggestions when present, but the feature must still work without a linked job.
- Every suggestion must show original bullet and proposed rewrite side by side.
- Proposed rewrites stay editable before acceptance.
- Acceptance updates the current resume draft only, not the source bullet library.
- Users must be able to restore the original bullet during the session.
- The assistant must not invent metrics, scope, outcomes, or achievements.
- Suggestions should include a short explanation of what improved.
- Low-confidence cases should ask for more detail instead of forcing a rewrite.

### Claude's Discretion
- Exact affordance placement inside the builder.
- Exact component layout for compare/edit/apply/revert.
- Whether job-analysis screens expose a lightweight handoff into builder AI assist.
- Copy distinction between general and job-tailored improvement.

### Deferred Ideas
- Batch rewrites
- Whole-section or whole-resume rewriting
- Auto-generated suggestions
- Multiple variants by default
- Writing accepted text back to the bullet library automatically
- Any fabricated achievements or inferred metrics
</user_constraints>

<phase_requirements>
## Proposed Phase Requirements

| ID | Description | Why it matters |
|----|-------------|----------------|
| AI-01 | System provides a local-AI provider abstraction configured for Ollama development use. | Avoids direct UI-to-model coupling and keeps costs local in development. |
| AI-02 | System exposes an authenticated bullet-rewrite API that returns structured output: rewritten text, rationale, confidence/status, and missing-detail guidance. | Gives the frontend a safe, explicit contract. |
| AI-03 | Builder users can invoke AI help for a single bullet, compare original vs suggestion, edit the suggestion, apply it to the draft, and revert during the session. | Delivers the user-visible workflow promised by the phase. |
| AI-04 | Job context is optional but supported; the same endpoint can produce general-strengthening or job-tailored rewrites. | Matches the phase boundary and existing builder/job flow. |
| AI-05 | The system rejects fabricated or low-evidence rewrites by returning a “needs more detail” style response instead of a misleading suggestion. | Protects trust and resume accuracy. |
| AI-06 | Automated coverage exists for provider behavior, API contracts, and builder apply/revert state handling. | Keeps the new AI path maintainable and safe. |
</phase_requirements>

## Existing Codebase Findings

### What already exists
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`
  - Owns the main builder flow, passes `job`, `draft`, and draft actions into `TailoringPanel`, and already coordinates modal/panel interactions.
- `client/src/features/resumes/components/build-resume/TailoringPanel.tsx`
  - Establishes the app's current builder-side suggestion/tailoring pattern and already works with optional job context.
- `client/src/features/jobs/components/EnhancedSuggestionItem.tsx`
  - Provides an established “suggestion card with rationale + CTA” visual language.
- `client/src/features/resumes/hooks/useResumeBuilderDraft.ts`
  - Centralizes draft mutations through Redux actions and is the right place to add AI-draft apply/revert actions.
- `client/src/features/resumes/components/build-resume/types.ts`
  - Defines the draft shape. It currently has only selected IDs and section metadata.
- `client/src/features/resumes/utils/resumeRenderModel.ts`
  - Builds rendered resume content from selected bullet IDs.
- `server/src/analysis/job-analysis-orchestrator.service.ts`
  - Already gathers job/profile context into a structured analysis pipeline and is a good reference for fetching profile/job inputs for AI prompting.
- `server/src/jobs/jobs.controller.ts`
  - Shows the existing authenticated controller pattern for job-aware endpoints.
- `shared/src/analysis.schema.ts`
  - Demonstrates the project pattern of shared Zod schemas consumed by both client and server.

### Architectural constraint that changes planning
- The builder draft currently stores only bullet IDs, work-history bullet IDs, skill IDs, project IDs, section visibility/order, and styling.
- Resume rendering currently resolves text from selected IDs, not from draft-local bullet content overrides.
- That means the product requirement "apply to draft without mutating bullet library" is not supported today.
- Phase 78 therefore needs explicit draft-local override state and render mapping updates in the frontend wave.

## Recommended Architecture

### 1. Shared AI contract
Create a new shared schema module for request/response types used by both client and server. Keep the API response structured rather than returning free-form text blobs.

Recommended response shape:
- `status`: `ready` | `needs_more_detail` | `blocked`
- `mode`: `general` | `job_tailored`
- `originalText`
- `suggestedText`
- `rationale`: short list or array of improvement notes
- `missingDetails`: prompts for evidence if confidence is too low
- `warnings`: optional trust or fidelity warnings

This mirrors the repo's existing shared-schema pattern and makes contract testing straightforward.

### 2. Server provider abstraction for Ollama
Do not call Ollama directly from controllers. Add a provider layer that:
- reads base URL and model from environment
- uses `fetch` from the server runtime to call Ollama's HTTP API
- maps raw model output into the shared structured schema
- enforces timeout and model-error handling

Recommended env vars:
- `OLLAMA_BASE_URL`
- `OLLAMA_MODEL`
- `OLLAMA_TIMEOUT_MS`
- optional feature flag: `AI_RESUME_ASSISTANT_ENABLED`

Use server-side prompts with hard guardrails:
- never fabricate numbers or claims
- preserve user evidence
- prefer ATS-friendly clarity
- if source evidence is thin, ask for detail rather than guessing

### 3. Backend orchestration endpoint
Expose an authenticated endpoint dedicated to bullet rewriting. Prefer a builder-oriented path over piggybacking on jobs analysis.

Recommended endpoint:
- `POST /ai/resume/bullet-rewrite`

Request should include:
- source bullet text
- source identity metadata if needed for tracing
- optional `jobId`
- rewrite mode (`general` or `job_tailored`)
- optional surrounding resume context if the planner decides it materially improves output

Backend responsibilities:
- verify job ownership if `jobId` is provided
- assemble minimal context from user profile and selected job
- call AI provider
- normalize result into shared schema
- refuse/return `needs_more_detail` when evidence is weak

### 4. Draft-local bullet override model
This is the most important frontend design choice.

Recommended approach:
- extend `ResumeBuilderDraft` with an `aiOverrides` map keyed by bullet ID
- store:
  - `originalText`
  - `suggestedText`
  - `appliedText`
  - `source` metadata (`general` or `job_tailored`, maybe jobId)
  - `lastUpdatedAt`
- update resume rendering and preview helpers to prefer override text when present
- keep source bullet-library records unchanged

This satisfies the user constraint without forcing a new persistence model in the bullet library.

### 5. Builder-local UI flow
Best fit is an action attached to selected-bullet surfaces inside the builder.

Recommended interaction:
1. User clicks `Improve with AI` on a bullet in the builder flow.
2. Dialog or side sheet opens.
3. User sees original bullet and either:
   - a loading state while request runs, or
   - an immediate `needs more detail` response if confidence is low.
4. Returned suggestion shows:
   - original
   - proposed rewrite
   - rationale
   - editable suggestion field
5. User can:
   - apply to draft
   - copy and tweak
   - revert to original
   - retry with or without job context

`BuildResumeWorkflow.tsx` is the right coordinator because it already owns draft state, job context, and builder-local dialogs.

## Project-Fit Recommendations

### Shared files likely needed
- `shared/src/ai-resume.schema.ts`

### Server files likely needed
- `server/src/ai/ai.module.ts`
- `server/src/ai/ai.controller.ts`
- `server/src/ai/ai.service.ts`
- `server/src/ai/providers/ollama.provider.ts`
- `server/src/ai/dto/rewrite-bullet.dto.ts`
- `server/src/ai/__tests__/...`
- `server/src/app.module.ts`

### Client files likely needed
- `client/src/features/resumes/components/build-resume/AiBulletAssistDialog.tsx`
- `client/src/features/resumes/redux/builderSlice.ts`
- `client/src/features/resumes/components/build-resume/types.ts`
- `client/src/features/resumes/utils/resumeRenderModel.ts`
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`
- `client/src/features/resumes/components/BulletSelector.tsx`
- `client/src/features/resumes/resumesApi.ts` or a new builder-local AI API slice
- client tests around builder apply/revert and UI flow

## Pitfalls To Avoid

### Pitfall 1: Saving AI rewrites back into the bullet library
This violates a locked decision and collapses the distinction between profile source data and draft output.

### Pitfall 2: Free-form AI responses without a schema
The frontend needs structured states like `ready` and `needs_more_detail`. A plain text response will force brittle parsing.

### Pitfall 3: Hiding low-confidence output behind optimistic UI
The phase explicitly prefers asking for more evidence over forcing a weak rewrite.

### Pitfall 4: Coupling rewrite UI to only job-linked resumes
Job context should improve suggestions, not gate the feature.

### Pitfall 5: Missing draft override plumbing
Without override-aware render/model logic, “apply to draft” will either do nothing meaningful or mutate the underlying bullet record.

## Delivery Strategy

### Wave 1
- Establish shared schema and server-side provider abstraction
- Add prompt rules and provider tests
- Keep this wave free of UI coupling

### Wave 2
- Add authenticated rewrite endpoint and orchestration
- Gather job/profile context safely
- Add contract and service tests

### Wave 3
- Add builder-local invoke/compare/edit/apply/revert UI
- Extend draft state and preview logic with bullet overrides
- Add integration tests for apply/revert and error states

## Validation Architecture

### Test Frameworks
| Area | Framework | Config | Quick Command |
|------|-----------|--------|---------------|
| Client | Vitest | `client/vitest.config.ts` | `npm run test:run --prefix client -- src/features/resumes/components/build-resume/__tests__/AiBulletAssistDialog.test.tsx src/features/resumes/utils/__tests__/resumeRenderModel.ai-overrides.test.ts --run` |
| Server | Jest | `server/package.json` (`jest`) | `npm test --prefix server -- --runInBand ai` |

### Phase Requirements -> Test Map
| Requirement | Behavior | Test Type | Automated Command | File Exists? |
|-------------|----------|-----------|-------------------|-------------|
| AI-01 | Ollama provider handles success, timeout, and malformed output | unit | `npm test --prefix server -- --runInBand ollama.provider` | ❌ Wave 1 |
| AI-02 | Rewrite endpoint validates request/response contract | integration | `npm test --prefix server -- --runInBand ai.controller` | ❌ Wave 2 |
| AI-03 | Apply/revert updates builder draft without mutating source bullets | client integration | `npm run test:run --prefix client -- src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.ai-assist.test.tsx --run` | ❌ Wave 3 |
| AI-04 | Job-aware and general modes both work | server integration | `npm test --prefix server -- --runInBand ai.service` | ❌ Wave 2 |
| AI-05 | Low-evidence response returns `needs_more_detail` instead of fabricated rewrite | unit/integration | `npm test --prefix server -- --runInBand ai.service ai.controller` | ❌ Wave 2 |
| AI-06 | Render model prefers AI override text for draft preview/export | unit | `npm run test:run --prefix client -- src/features/resumes/utils/__tests__/resumeRenderModel.ai-overrides.test.ts --run` | ❌ Wave 3 |

### Recommended Full Validation Commands
- `npm run lint:ci`
- `npm run test:ci`

## Sources

### Primary
- Local codebase:
  - `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`
  - `client/src/features/resumes/components/build-resume/TailoringPanel.tsx`
  - `client/src/features/resumes/hooks/useResumeBuilderDraft.ts`
  - `client/src/features/resumes/components/build-resume/types.ts`
  - `client/src/features/resumes/utils/resumeRenderModel.ts`
  - `server/src/analysis/job-analysis-orchestrator.service.ts`
  - `server/src/jobs/jobs.controller.ts`
  - `shared/src/analysis.schema.ts`

## Metadata

**Research date:** 2026-03-13
**Valid until:** 2026-06-13
