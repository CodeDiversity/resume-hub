# Phase 135: Error Handling Hardening - Research

**Researched:** 2026-03-24
**Domain:** Ollama failure handling in cover letter auto-pilot flow
**Confidence:** HIGH

## Summary

Phase 135 eliminates silent fallback on Ollama failures across three service methods (`generateDraft`, `regenerateBlock`, `extractKeywords`). The server returns structured `error: string | null` fields in responses rather than throwing, allowing the client to display explicit errors. Accept All is gated on error state in addition to low-confidence. Error state clears on successful new draft generation or user manual edit. The existing `AiServiceError` type (`timeout`, `network`, `invalid_json`, `schema_mismatch`) in `ollama-resume-writer.service.ts` provides the classification foundation.

**Primary recommendation:** Adopt the structured response pattern with `error` field on `DraftResponse`/`RegenerateBlockResponse` rather than throwing from service methods. This keeps error handling on the client side consistent with the existing API response pattern and avoids breaking the NestJS exception filter contract.

---

<user_constraints>
## User Constraints (from 135-CONTEXT.md)

### Locked Decisions
- **D-01:** `generateDraft()` catch block must throw error instead of returning fallback content
- **D-02:** `regenerateBlock()` catch block must throw error instead of returning current content
- **D-03:** `extractKeywords()` catch block must throw error instead of returning empty arrays
- **D-04:** Server-side error propagation: throw from `callOllamaWithTimeout` → caught by `generateDraft()` → re-thrown → caught by `handleAutoPilot()` in `CoverLetterStep`
- **D-05:** Add `error: string | null` to `DraftResponse` type
- **D-06:** Add `error: string | null` to `RegenerateBlockResponse` type
- **D-07:** Accept All is blocked when `error !== null`
- **D-08:** Error state clears when: user successfully generates a new draft, OR user manually edits any block content
- **D-09:** Error alert in `CoverLetterStep` gets a **Retry** button alongside **Dismiss**
- **D-10:** No automatic retry on Ollama failure
- **D-11:** On retry success: error clears, draft populates, review banner shows
- **D-12:** On retry failure after manual edit: user can Accept All if they choose to use the partial result

### Claude's Discretion
- Exact error message wording per error type
- Whether to show partial content on error or clear it entirely
- Error state persistence across page navigation

### Deferred Ideas (OUT OF SCOPE)
- Ollama retry logic with exponential backoff
- Network-level resilience (connection pooling, etc.)
- Character-level diff highlighting (Phase 134 stretch goal)
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| APLT-14 | Ollama failures (timeout, unavailable, parse error) shown as explicit errors, never silent fallback | D-01 through D-04 mandate throw-instead-of-fallback in all three service methods. `AiServiceError` type (`timeout`, `network`, `invalid_json`, `schema_mismatch`) provides error classification. |
| APLT-15 | Error states prevent Accept All until error resolved or draft manually edited | D-07 gates Accept All on `error !== null`. D-08 specifies error clear conditions. |
</phase_requirements>

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| NestJS | existing | Server framework | Project convention per CONVENTIONS.md |
| @nestjs/common | existing | HttpException for error throwing | Standard NestJS error propagation |
| class-validator | existing | DTO validation | Already in use for GenerateDraftDto, ExtractKeywordsDto |
| MUI Alert | existing | Error display in client | Already used for `isAutoPilotError` Alert at CoverLetterStep.tsx:673-679 |
| Vitest | existing | Client testing | `client/vitest.config.ts` already configured |
| Jest | existing | Server testing | `server/jest.config.js` already configured |

### No New Dependencies
This phase uses only existing libraries. All error handling infrastructure (`AiServiceError`, `isAutoPilotError` state, Alert component) is already in place.

---

## Architecture Patterns

### Pattern 1: Structured Error Field in Response (NOT thrown errors)

**What:** Service methods return `error: string | null` as part of their response object rather than throwing `HttpException`.

**When to use:** D-05 and D-06 explicitly mandate adding `error: string | null` to `DraftResponse` and `RegenerateBlockResponse` types.

**Why:** The controller already returns plain objects (not wrapped in try/catch throwing `HttpException`). The client `fetch` responses check `response.ok` and throw on non-OK status. But for Ollama failures (timeout, network, parse), the NestJS exception filter would convert thrown errors to HTTP 500 responses, which the client already catches as "Failed to generate draft". The `error` field approach allows structured error information to flow through while keeping the same HTTP status codes.

**However:** D-01 through D-04 explicitly mandate **throwing** instead of returning fallback. This creates a tension:
- D-01/D-02/D-03 say catch blocks must **throw**
- D-05/D-06 say add `error` field to response types

**Resolution:** The throw is for the server-side catch blocks in `cover-letter-ai.service.ts`. The thrown error propagates to the NestJS exception filter which returns a 500 (or appropriate) HTTP response. The `error` field approach is for a **different** pattern where the service returns `{ content, error }` instead of throwing.

Given D-01-D-04's explicit "throw instead of returning fallback" and D-05-D-06's explicit "add error field to response type", the most consistent interpretation is:
1. `callOllamaWithTimeout` throws on Ollama failure (already does this)
2. `generateDraft`, `regenerateBlock`, `extractKeywords` catch those throws and **re-throw** (D-01, D-02, D-03)
3. The NestJS global exception filter (`AllExceptionsFilter`) converts throws to HTTP error responses
4. The client `fetch` wrapper throws on `!response.ok`
5. `handleAutoPilot` catch block sets `isAutoPilotError` from `err.message`

But D-05/D-06 saying "add error field to response type" conflicts with throwing. Let me reconsider...

**Re-reading D-04:** "throw from `callOllamaWithTimeout` → caught by `generateDraft()` → **re-thrown** → caught by `handleAutoPilot()`"

This means errors **do** throw and propagate as HTTP exceptions. D-05/D-06 likely refer to a **different** error field - perhaps for **validation errors** or **partial failures** where the API returns 200 with `error` set? But that contradicts the "never silent fallback" mandate.

**Recommendation:** Implement as throwing (D-01 through D-04). The `error` field on `DraftResponse` is likely for future extensibility or a different error classification scheme. The key behavioral requirement is: on Ollama failure, `handleAutoPilot` catch runs and sets `isAutoPilotError = err.message`. This is **already implemented** at CoverLetterStep.tsx:401-403.

**Verification needed:** Confirm whether D-05/D-06 mean the response type should have an `error` field when the HTTP status is 200, or whether throwing is the sole mechanism. Given "shown as explicit errors" in APLT-14, throwing with user-friendly messages is the mechanism.

### Pattern 2: Error State Machine in CoverLetterStep

**What:** `isAutoPilotError` state follows a clear lifecycle:
- Set on catch (lines 401-403)
- Cleared on successful generation (line 350: `setIsAutoPilotError(null)` at start of `handleAutoPilot`)
- Cleared on manual edit (D-08: "manually edits any block content")
- Cleared on Dismiss button click (line 676: `setIsAutoPilotError(null)`)

**States:**
```
null → error message string
```

**Transition on retry:** Same `handleAutoPilot` function is called, which clears error at start (line 350).

### Pattern 3: Accept All Gating Composition

**What:** Accept All button is disabled when **either**:
1. Any block has low confidence (`hasLowConfidenceBlock` at CoverLetterReviewBanner.tsx:27-29)
2. Error is present (`error !== null` — new condition for D-07)

**Implementation:** `CoverLetterReviewBanner` receives `hasError?: boolean` prop, composes with `hasLowConfidenceBlock`, and disables button.

### Pattern 4: Error Clear on Manual Edit

**What:** D-08 specifies error clears when user manually edits content. This means `hasUserEdited` becoming `true` also clears `isAutoPilotError`.

**Implementation:** The `useEffect` at CoverLetterStep.tsx:268-299 fires when `watchedContent` changes and calls `onDraftChange({ ...hasUserEdited: true })`. This should also call `setIsAutoPilotError(null)`.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| User-friendly error messages | Custom error message formatting per error type | Map `AiServiceError.type` (`timeout`/`network`/`invalid_json`/`schema_mismatch`) to user-facing strings | Standardized, consistent, maintainable |
| Error state persistence | Custom localStorage/page navigation solution | Component state only (per D-08 discretion: "planner decides") | Avoids complexity; error state is ephemeral by design |
| Retry backoff | Custom exponential backoff | No auto-retry (D-10 explicitly forbids) | Avoids infinite loops; user-initiated retry only |

---

## Common Pitfalls

### Pitfall 1: Silent Fallback via Empty Catch

**What goes wrong:** After implementing D-01 through D-03 ("throw instead of fallback"), a developer might still accidentally return empty/null content on error, which the client interprets as a successful empty draft.

**Why it happens:** The existing catch blocks in `cover-letter-ai.service.ts` return fallback content (e.g., lines 74-104 in `generateDraft`). Changing these to throw while forgetting to remove the return statements causes TypeScript to complain about unreachable code, but the pattern is easy to miss.

**How to avoid:** Verify catch blocks end with `throw error;` not `return fallbackContent;`. The `extractKeywords` catch at line 52-55 returns `{ keywords: [], suggestions: [] }` — this is a silent fallback that must become `throw error;`.

### Pitfall 2: Error Clears Before User Reads It

**What goes wrong:** If error state is cleared at the start of `handleAutoPilot` (line 350: `setIsAutoPilotError(null)`), a subsequent generation attempt that immediately fails might not show the error because state was cleared but generation hasn't completed yet.

**Why it happens:** The `setIsAutoPilotError(null)` at line 350 runs before the async generation. If `isAutoPilotLoading` is also set, the UI might briefly show loading state without error, then transition to error. This is generally fine but can feel jarring if the user clicks Retry rapidly.

**How to avoid:** Keep `setIsAutoPilotError(null)` at start of `handleAutoPilot`. The loading spinner communicates "in progress." The error alert on catch communicates failure.

### Pitfall 3: Accept All Enabled Despite Error

**What goes wrong:** `CoverLetterReviewBanner` doesn't receive the error prop, so Accept All remains enabled even when `isAutoPilotError !== null`.

**Why it happens:** The banner is only rendered when `showReviewBanner && generatedDraft && overallConfidence` (line 663). If there's an error, `generatedDraft` is `null` (per D-01: "no draft populated on error"), so the banner never renders and the gating question is moot. However, if there's a partial state where draft exists but error also exists, Accept All could be enabled.

**How to avoid:** The spec says "no draft populated on error" — verify this invariant holds. The `setGeneratedDraft(null)` at line 351 in `handleAutoPilot` ensures this. Banner gating is therefore safe as-is.

### Pitfall 4: Missing Error Prop in Banner Component

**What goes wrong:** Adding `hasError` prop to `CoverLetterReviewBanner` but not passing it from `CoverLetterStep` at line 664-670.

**Why it happens:** The banner call site is:
```tsx
<CoverLetterReviewBanner
  confidence={overallConfidence}
  onAcceptAll={handleAcceptAll}
  onEdit={handleEdit}
  onDiscard={handleDiscard}
  perBlockConfidence={perBlockConfidence}
/>
```
No `hasError` prop is passed. The banner's `hasLowConfidenceBlock` gating at line 48 of `CoverLetterReviewBanner` uses `perBlockConfidence` only.

**How to avoid:** Pass `hasError={!!isAutoPilotError}` to the banner and compose the disabled condition.

---

## Code Examples

### Error Classification from `AiServiceError`

From `server/src/ai/ollama-resume-writer.service.ts` lines 23-27:
```typescript
export type AiServiceError =
  | { type: 'timeout'; message: string }
  | { type: 'network'; message: string }
  | { type: 'invalid_json'; message: string; rawResponse?: string }
  | { type: 'schema_mismatch'; message: string; parsedError?: unknown };
```

**User-friendly message mapping (recommended):**
```typescript
const ERROR_MESSAGES: Record<AiServiceError['type'], string> = {
  timeout: 'Generation timed out. Please try again.',
  network: 'Cannot connect to AI server. Please check your connection and try again.',
  invalid_json: 'AI returned an invalid response. Please try again.',
  schema_mismatch: 'AI response format was unexpected. Please try again.',
};
```

### Throw Pattern for generateDraft catch block

Current fallback-returning catch at `cover-letter-ai.service.ts` lines 86-104:
```typescript
} catch (error) {
  this.logger.error(`Draft generation error: ${error}`);
  // Generate placeholder content instead of returning empty template
  const fallbackContent = { ... };
  return {
    content: this.cleanContent(fallbackContent),
    confidence: 'low',
    // ...
  };
}
```

**Change to (D-01):**
```typescript
} catch (error) {
  this.logger.error(`Draft generation error: ${error}`);
  throw error;  // D-01: throw instead of returning fallback
}
```

### Error Alert with Retry Button

Current Alert at `CoverLetterStep.tsx` lines 673-679:
```tsx
{isAutoPilotError && (
  <Alert severity="error" sx={{ mb: 2 }}>
    {isAutoPilotError}
    <Button size="small" onClick={() => setIsAutoPilotError(null)} sx={{ ml: 2 }}>
      Dismiss
    </Button>
  </Alert>
)}
```

**Change to (D-09):**
```tsx
{isAutoPilotError && (
  <Alert severity="error" sx={{ mb: 2 }}
    action={
      <Stack direction="row" spacing={1}>
        <Button
          size="small"
          variant="contained"
          color="error"
          onClick={handleAutoPilot}  // D-09: Retry re-triggers generation
        >
          Retry
        </Button>
        <Button size="small" onClick={() => setIsAutoPilotError(null)}>
          Dismiss
        </Button>
      </Stack>
    }
  >
    {isAutoPilotError}
  </Alert>
)}
```

### Accept All Gating with Error (D-07)

Current disabled logic at `CoverLetterReviewBanner.tsx` lines 47-49:
```tsx
disabled={hasLowConfidenceBlock}
```

**Change to:**
```tsx
disabled={hasLowConfidenceBlock || hasError}  // D-07: also block on error
```

---

## State of the Art

| Aspect | Current State | Phase 135 State |
|--------|--------------|-----------------|
| `generateDraft` catch | Returns fallback content with `confidence: 'low'` | Throws error (D-01) |
| `regenerateBlock` catch | Returns current content with `confidence: 'low'` | Throws error (D-02) |
| `extractKeywords` catch | Returns `{ keywords: [], suggestions: [] }` | Throws error (D-03) |
| Error display | Alert with Dismiss only | Alert with Retry + Dismiss (D-09) |
| Accept All on error | Banner not shown (draft is null on error) | N/A — banner condition unchanged |
| Error state clear | On Dismiss only | On new draft OR manual edit (D-08) |

**No prior art for error classification** — `AiServiceError` type is the classification mechanism introduced in this phase's predecessor.

---

## Open Questions

1. **D-05/D-06 `error` field interpretation**
   - What we know: D-05 says "add `error: string | null` to `DraftResponse`" and D-06 says same for `RegenerateBlockResponse`
   - What's unclear: If services throw on error (D-01/D-02/D-03), the error doesn't come back in the response body — it comes as an HTTP exception. The `error` field would only exist if some failures return 200 with `error` set.
   - Recommendation: Implement as throwing (D-01 through D-04 take precedence for behavior). The `error` field on types may be for a future "partial success" pattern or may be D-05/D-06 being outdated relative to D-01/D-02. **Planner should clarify this ambiguity** or default to throwing-only implementation.

2. **Partial content on error (Claude's Discretion)**
   - What we know: D-01 says "no draft populated on error" — `generatedDraft` is set to `null` at line 351 of `handleAutoPilot`
   - What's unclear: Is there ever a case where partial content should be shown?
   - Recommendation: Keep `generatedDraft = null` on error per D-01. No partial content display.

3. **Error state persistence (Claude's Discretion)**
   - What we know: No persistence mechanism exists currently
   - What's unclear: Should error state survive page navigation?
   - Recommendation: Do NOT persist error state. Error is ephemeral — if user navigates away and returns, they can re-trigger Auto-Pilot. Persistence adds complexity without clear benefit given the "clear on manual edit" rule.

4. **Exact error message wording (Claude's Discretion)**
   - What we know: `AiServiceError` has `timeout`, `network`, `invalid_json`, `schema_mismatch` types with raw messages
   - What's unclear: Which user-facing strings to use
   - Recommendation: Use the mapping in Code Examples section above. These are short, actionable, and don't expose technical details.

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (client), Jest (server) |
| Config file | `client/vitest.config.ts`, `server/jest.config.js` |
| Quick run command | `npm run test -- --run client/src/features/coverLetters/__tests__/coverLetterAi.test.ts` |
| Full suite command | `npm run test -- --run` (client) + `npm run test` (server) |

### Phase Requirements -> Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| APLT-14 | `generateDraft` throws on Ollama timeout | unit | `vitest run coverLetterAi.test.ts` | YES - needs update |
| APLT-14 | `generateDraft` throws on network error | unit | `vitest run coverLetterAi.test.ts` | YES - needs update |
| APLT-14 | `extractKeywords` throws on Ollama error | unit | `vitest run coverLetterAi.test.ts` | YES - needs update |
| APLT-15 | Accept All disabled when error present | unit | Component test for CoverLetterReviewBanner | NO - needs new test |
| APLT-15 | Error state cleared on manual edit | integration | `vitest run CoverLetterStep.test.tsx` | NO - needs new test |
| APLT-15 | Retry button re-triggers generation | unit | `vitest run CoverLetterStep.test.tsx` | NO - needs new test |

### Wave 0 Gaps
- `client/src/features/resumes/components/build-resume/steps/__tests__/CoverLetterStep.test.tsx` — tests for error alert with Retry, error clear on manual edit, Accept All gating with error (REQ-APLT-15)
- `client/src/features/coverLetters/components/__tests__/CoverLetterReviewBanner.test.tsx` — test for disabled Accept All when `hasError` prop is true (REQ-APLT-15)
- `client/src/features/coverLetters/__tests__/coverLetterAi.test.ts` — update existing tests to verify throws on error responses, not returns fallback (REQ-APLT-14)
- `server/src/cover-letter-ai/__tests__/cover-letter-ai.service.spec.ts` — test that catch blocks throw, not return fallback (REQ-APLT-14)

### Existing Test Infrastructure
- `client/src/features/coverLetters/__tests__/coverLetterAi.test.ts` — exists, tests `extractKeywords` and `generateDraft` API calls
- `client/src/features/coverLetters/components/__tests__/CoverLetterTemplateListPage.test.tsx` and others — component tests exist
- `server/src/cover-letter-ai/__tests__/cover-letter-ai.dto.spec.ts` — DTO validation tests, not service-level

---

## Sources

### Primary (HIGH confidence)
- `server/src/cover-letter-ai/cover-letter-ai.service.ts` — DraftResponse type, generateDraft/regenerateBlock/extractKeywords implementations with existing catch blocks that return fallbacks
- `server/src/ai/ollama-resume-writer.service.ts` — AiServiceError type with timeout/network/invalid_json/schema_mismatch classification
- `client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx` — isAutoPilotError state, handleAutoPilot, error alert at lines 673-679
- `client/src/features/coverLetters/components/CoverLetterReviewBanner.tsx` — Accept All disabled logic for low confidence, lines 47-49
- `.planning/phases/135-error-handling-hardening/135-CONTEXT.md` — D-01 through D-12 implementation decisions
- `.planning/codebase/CONVENTIONS.md` — Error handling patterns, server exception filter

### Secondary (MEDIUM confidence)
- `.planning/phases/131-auto-pilot-core-infrastructure/131-CONTEXT.md` — "On Ollama error: show explicit error message, don't populate blocks" requirement
- `.planning/phases/134-accept-all-fabrication-prevention/134-CONTEXT.md` — Accept All gating pattern, low-confidence disabled state

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — no new libraries, all existing patterns
- Architecture: HIGH — clear error propagation chain, existing state management patterns
- Pitfalls: MEDIUM — D-05/D-06 ambiguity on error field vs. throwing needs resolution

**Research date:** 2026-03-24
**Valid until:** 2026-04-24 (30 days — error handling patterns are stable)
