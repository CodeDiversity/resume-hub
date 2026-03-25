# Phase 124: Personalization Engine - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-22
**Phase:** 124-personalization-engine
**Areas discussed:** Substitution Engine Location, Fallback Strategy, Hiring Manager Field Location, Data Access Pattern

---

## Gray Area: Substitution Engine Location

| Option | Description | Selected |
|--------|-------------|----------|
| Client-side utility function | Placed in `client/src/features/coverLetters/utils/`, shared by Preview and PDF phases | ✓ |
| Server-side utility | Substitution happens in backend before sending to client | |
| Shared utility (both client/server) | More complex, would need shared package | |

**User's choice:** Client-side utility function
**Notes:** Best fit — Preview (Phase 125) is client-side, PDF (Phase 126) can also be client-side. Single utility keeps logic in one place.

---

## Gray Area: Fallback Strategy

| Option | Description | Selected |
|--------|-------------|----------|
| Show raw placeholder if missing | `{{company}}` stays as `{{company}}` if company is blank | ✓ |
| Fall back to "Unknown" | Generic fallback for all missing values | |
| Silent empty string | Replace with empty string, user won't notice | |

**User's choice:** Show raw placeholder for company/jobTitle; "Hiring Manager" fallback for hiringManager (per PER-03)
**Notes:** PER-03 explicitly requires "Hiring Manager" fallback. Company/title blanks indicate incomplete data — user should see the raw placeholder.

---

## Gray Area: Hiring Manager Field Location

| Option | Description | Selected |
|--------|-------------|----------|
| Application model | Each application has its own contact (flexible for same job, different contacts) | ✓ |
| Job model | One contact per job posting | |

**User's choice:** Application model
**Notes:** Same job could have different hiring managers for different applications. Application already has coverLetterId relation — logical grouping.

---

## Gray Area: Data Access Pattern

| Option | Description | Selected |
|--------|-------------|----------|
| Utility receives values as object | `{company, jobTitle, hiringManager}` passed in | ✓ |
| Utility fetches from API | Utility would need Application ID and make API call | |
| Utility receives Application object | Utility extracts values from nested relation | |

**User's choice:** Utility receives values as object
**Notes:** Calling code (preview/PDF) already has access to application + job data. Clean separation — utility is pure and stateless.

---

## Claude's Discretion

- Utility filename and exact function signature
- Regex pattern for placeholder matching
- Exact directory structure (`utils/` vs `lib/`)
- Prisma field type (String? vs String with default)

## Deferred Ideas

None — discussion stayed within phase scope.
