# Phase 135: Error Handling Hardening - Context

**Gathered:** 2026-03-24
**Status:** Ready for planning

<domain>
## Phase Boundary

Ollama failures (timeout, unavailable, parse error) are shown as explicit errors, never silent fallback content. Error states prevent Accept All until the error is resolved or draft is manually edited.

**In scope:**
- Silent fallback elimination in generateDraft, regenerateBlock, extractKeywords
- Error state tracking with Accept All gating
- Retry button on error alerts

**Out of scope for this phase:**
- Ollama retry logic / exponential backoff (future phase)
- Network-level resilience (connection pooling, etc.)
- Bullet selection error handling (already non-blocking per Phase 132)

</domain>

<decisions>
## Implementation Decisions

### Silent Fallback Elimination
- **D-01:** `generateDraft()` catch block must throw error instead of returning fallback content — client shows explicit error, no draft populated
- **D-02:** `regenerateBlock()` catch block must throw error instead of returning current content — client shows per-block error inline
- **D-03:** `extractKeywords()` catch block must throw error instead of returning empty arrays — client shows snackbar warning
- **D-04:** Server-side error propagation: throw from `callOllamaWithTimeout` → caught by `generateDraft()` → re-thrown → caught by `handleAutoPilot()` in `CoverLetterStep`

### Error State & Accept All Gate
- **D-05:** Add `error: string | null` to `DraftResponse` type — service returns error message instead of throwing for structured handling
- **D-06:** Add `error: string | null` to `RegenerateBlockResponse` type — same pattern for per-block regeneration
- **D-07:** Accept All is blocked when `error !== null` (in addition to existing low-confidence gate)
- **D-08:** Error state clears when: user successfully generates a new draft, OR user manually edits any block content (hasUserEdited flag)

### Retry Strategy
- **D-09:** Error alert in `CoverLetterStep` gets a **Retry** button alongside **Dismiss** — re-triggers `handleAutoPilot()`
- **D-10:** No automatic retry on Ollama failure — prevents infinite loops on persistent failures
- **D-11:** On retry success: error clears, draft populates, review banner shows
- **D-12:** On retry failure after manual edit: user can Accept All if they choose to use the partial result

### Claude's Discretion
- Exact error message wording — researcher to recommend user-friendly phrasing per error type
- Whether to show partial content on error or clear it entirely — researcher to investigate based on existing Partial Error handling patterns
- Error state persistence across page navigation (if user leaves step and returns) — planner decides

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Cover Letter Auto-Pilot
- `.planning/phases/131-auto-pilot-core-infrastructure/131-CONTEXT.md` — Auto-Pilot trigger, review banner, edit-lock context (notably: "On Ollama error: show explicit error message, don't populate blocks")
- `.planning/phases/134-accept-all-fabrication-prevention/134-CONTEXT.md` — Accept All gating, fabrication warnings context

### AI Generation Server
- `server/src/cover-letter-ai/cover-letter-ai.service.ts` — `DraftResponse` type, `generateDraft()`, `regenerateBlock()`, `extractKeywords()` methods that need error hardening
- `server/src/cover-letter-ai/cover-letter-ai.prompt.ts` — `buildDraftPrompt`, `buildSingleBlockPrompt` for context on what AI generates
- `server/src/ai/ollama-resume-writer.service.ts` — `callOllamaWithTimeout()` with existing timeout/network/invalid_json error types, `AiServiceError` union type

### Client Auto-Pilot
- `client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx` — `handleAutoPilot()`, `isAutoPilotError` state, error alert UI with Dismiss button, Accept All gating logic
- `client/src/features/coverLetters/coverLetterAi.ts` — `generateDraft()`, `regenerateBlock()`, `extractKeywords()` client functions
- `client/src/features/coverLetters/components/CoverLetterReviewBanner.tsx` — Accept All button that needs error-state gating

### Types
- `client/src/features/coverLetters/types/coverLetter.d.ts` — `CoverLetterContent`, `BlockName`, `DraftResponse` type definitions

### Conventions
- `.planning/codebase/CONVENTIONS.md` — Error handling patterns, server exception filter

</canonical_refs>

<codebase>
## Existing Code Insights

### Reusable Assets
- `AiServiceError` type already defines: `timeout`, `network`, `invalid_json`, `schema_mismatch` — reuse for error classification
- `isAutoPilotError` state + Alert UI in `CoverLetterStep` already exists — only needs Retry button added
- `CoverLetterReviewBanner` already has disabled Accept All logic for low-confidence — reuse for error gating

### Established Patterns
- `callOllamaWithTimeout()` already throws typed errors that `normalizeError()` classifies
- Error alert with Dismiss button already in `CoverLetterStep` (line 673-679)
- `hasUserEdited` flag pattern exists for clearing edit-lock — reuse for clearing error state

### Integration Points
- `DraftResponse` type: add `error?: string` field
- `RegenerateBlockResponse` type: add `error?: string` field
- `CoverLetterStep`: add error-aware Accept All gating + Retry button in error alert
- `CoverLetterReviewBanner`: Accept All button disabled when error is present
- `cover-letter-ai.service.ts`: remove fallback returns in catch blocks → throw instead

</codebase>

<specifics>
## Specific Ideas

No specific UI references — user approved standard error alert patterns with Retry button.

</specifics>

<deferred>
## Deferred Ideas

- Ollama retry logic with exponential backoff — future phase (would need separate retry queue / job system)
- Network-level resilience (connection pooling, fallback to different Ollama instance) — future phase
- Character-level diff highlighting — Phase 134 deferred (stretch goal)

---

*Phase: 135-error-handling-hardening*
*Context gathered: 2026-03-24*
