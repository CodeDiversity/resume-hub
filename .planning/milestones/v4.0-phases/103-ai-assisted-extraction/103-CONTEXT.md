# Phase 103: ai-assisted-extraction - Context

**Gathered:** 2026-03-17
**Status:** Ready for planning

<domain>
## Phase Boundary

Add optional AI-assisted extraction to the existing job import flow when AI is enabled. This phase improves extraction of structured fields within the import modal, while preserving the existing deterministic flow as the fallback path. Keyword extraction, job saving, and downstream tailoring integration stay on their existing paths.

</domain>

<decisions>
## Implementation Decisions

### Result presentation
- When AI is enabled, extraction should be AI-first rather than asking the user to compare AI and deterministic results.
- The user should not see both result sets side by side; the flow should resolve to one source at a time.
- The review form should continue to be the place where the user edits the final extracted values before saving.
- Confidence badges should remain visible in the review UI for AI-assisted results.

### Fallback behavior
- Any AI failure should immediately fall back to deterministic extraction.
- Fallback should be quiet rather than blocking or prominently interrupting the flow.
- The system should not retry AI automatically before falling back.
- Partial AI output should be discarded rather than merged with deterministic results.

### AI extraction scope
- AI only improves structured field extraction for title, company, location, and remote status.
- Keywords remain fully deterministic from the existing Phase 102 extraction path.
- If AI is unsure about a field, it should leave that field blank rather than guessing.
- AI responses should include per-field confidence values so the existing badge pattern still applies.

### AI entry point
- Keep a single primary `Extract` action in the modal when AI is enabled.
- Do not add a separate AI button, toggle, or mode selector in the input step.
- The modal may include only subtle copy indicating that AI assistance is being used.
- If the user goes back from review and extracts again while AI is enabled, it should run the same AI-first flow again.

### Claude's Discretion
- Exact helper text or subtle AI labeling in the modal
- Exact fallback copy, if any is shown at all
- Exact request/response contract details needed to support per-field AI confidence
- Whether the AI path uses a dedicated endpoint or extends the current extraction endpoint

</decisions>

<specifics>
## Specific Ideas

- "AI should be enabled if AI is enabled, and it should fall back to deterministic extraction."
- "Ideally, these will never both be there. Its AI or deterministic."
- Keep the current import flow feeling simple: paste text, click `Extract`, review fields, save.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/features/jobs/components/JobImportModal.tsx`: Already owns the two-step import flow, extraction loading state, editable review form, and confidence badge placement.
- `client/src/features/jobs/services/jobImport.ts`: Existing client transport for `/parser/extract-job`; likely extension point for AI-aware extraction requests.
- `client/src/features/feature-flags/useFeatureFlag.ts`: Existing client hook for gating AI behavior with `VITE_AI_ENABLED`.
- `client/src/features/feature-flags/AiFlagWrapper.tsx`: Reusable wrapper if any AI-only copy or UI needs conditional rendering.
- `server/src/common/guards/ai-enabled.guard.ts`: Existing server-side AI gate returning `AI_DISABLED` when AI is off.
- `server/src/ai/ollama-resume-writer.service.ts`: Existing AI service pattern for Ollama-backed requests, timeout handling, and normalized failures.

### Established Patterns
- Client AI features fail closed from `VITE_AI_ENABLED`; only `"true"` enables AI.
- Server AI routes already use `AiEnabledGuard` for graceful disabling behavior.
- The current import flow resets low-confidence fields to empty values before review, which matches the user's preference for blanks over guesses.
- The current review step already displays per-field confidence badges, so AI should fit that same UI pattern rather than introducing a second result presentation model.

### Integration Points
- `JobImportModal` extraction trigger and review-state population are the main client integration points.
- `/parser/extract-job` is the existing public extraction entry point; planning must decide whether AI extends it or introduces a nearby AI-specific route.
- `ParserService.extractJobFields()` is the current deterministic extraction source and the required fallback implementation.
- The existing deterministic keyword extraction in `ParserService` should remain the keyword source even when structured fields come from AI.

</code_context>

<deferred>
## Deferred Ideas

None - discussion stayed within phase scope.

</deferred>

---

*Phase: 103-ai-assisted-extraction*
*Context gathered: 2026-03-17*
