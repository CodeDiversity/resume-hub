# Phase 135: Error Handling Hardening - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-24
**Phase:** 135-error-handling-hardening
**Areas discussed:** Silent fallback elimination, Error state & Accept All gate, Retry strategy

---

## Silent Fallback Elimination

| Option | Description | Selected |
|--------|-------------|----------|
| Keep fallback content | Catch blocks return generic placeholder content with low confidence | |
| Throw errors | Catch blocks throw, client shows explicit error, no draft populated | ✓ |

**User's choice:** Throw errors
**Notes:** User accepted recommendation. Key insight: Phase 131 already specified "On Ollama error: show explicit error message, don't populate blocks" — the service implementation just wasn't matching the spec.

---

## Error State & Accept All Gate

| Option | Description | Selected |
|--------|-------------|----------|
| Throw + no draft | Error thrown, no draft shown, Accept All blocked by absence of draft | |
| Return error in response | Add `error: string` field to DraftResponse, client tracks error state | ✓ |

**User's choice:** Return error in response
**Notes:** User accepted recommendation. Allows showing partial content on error without Accept All being available.

---

## Retry Strategy

| Option | Description | Selected |
|--------|-------------|----------|
| Retry button | Error alert has Dismiss + Retry, Retry re-triggers handleAutoPilot | ✓ |
| Auto-retry | Automatic retry with backoff on Ollama failure | |

**User's choice:** Retry button
**Notes:** User accepted recommendation. Auto-retry deferred to future phase (would need job/retry queue system).

---

## Claude's Discretion

- Exact error message wording — deferred to researcher/planner
- Whether to show partial content on error or clear entirely — deferred to researcher/planner
- Error state persistence across navigation — deferred to planner

## Deferred Ideas

- Ollama retry logic with exponential backoff — future phase
- Network-level resilience — future phase

---

*Phase: 135-error-handling-hardening*
*Discussion date: 2026-03-24*
