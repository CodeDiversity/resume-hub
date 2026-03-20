# Phase 82: Backend Feature Flag Infrastructure - Context

**Gathered:** 2026-03-14
**Status:** Ready for planning

<domain>
## Phase Boundary

Establish backend AI feature-flag infrastructure using environment variables and route protection so AI-scoped APIs can be enabled/disabled predictably. This phase includes API behavior for blocked routes and environment-variable documentation, without expanding into frontend conditional rendering beyond env contract alignment.

</domain>

<decisions>
## Implementation Decisions

### Blocked API contract
- When AI is disabled and a protected endpoint is blocked, return the standard API error envelope (not a custom/minimal shape).
- Use a single canonical user-facing message across blocked AI responses.
- Include a machine-readable error code `AI_DISABLED` in blocked responses.
- Preserve auth-first behavior: unauthenticated/unauthorized requests still return auth errors before feature-flag blocking applies.

### Endpoint coverage
- AI rewrite endpoint is in scope for blocking when disabled.
- `/parser/analyze` is classified as non-AI NLP and should remain available when AI is disabled.
- `/jobs/:id/analysis` should remain available when AI is disabled.
- Analysis routes should stay aligned with each other (no split behavior between `/jobs/:id/analysis` and `/parser/analyze`).

### Flag semantics and env contract
- `AI_ENABLED` should default to disabled when missing.
- Parse boolean values case-insensitively for `true`/`false`.
- `VITE_AI_ENABLED` should follow the same default behavior as backend (`AI_ENABLED`) to avoid mismatch.
- Add `.env.example` documentation in root, `client/`, and `server/` scopes.

### Scope alignment note (must resolve before planning)
- Current v3.10 requirement `FLAG-05` and roadmap text currently imply job analysis endpoints are AI-scoped and blocked when disabled.
- Discussion decision keeps job analysis routes available when AI is disabled.
- Planning should not proceed until requirements/roadmap are explicitly updated to reflect this decision, or this decision is reverted.

### Claude's Discretion
- Exact canonical message text content as long as it clearly communicates AI is disabled.
- Exact error-envelope field placement for `AI_DISABLED` as long as existing API error compatibility is preserved.
- Exact normalization utility/API for case-insensitive boolean parsing.

</decisions>

<specifics>
## Specific Ideas

- User concern: job analysis may be NLP-driven and not necessarily part of AI-disable behavior; do not block analysis routes by default in this phase.
- Keep behavior predictable and testable through a stable machine-readable disabled code.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `server/src/app.module.ts`: global `ConfigModule.forRoot({ isGlobal: true })` already provides env access via `ConfigService`.
- `server/src/resumes/resume-ai.controller.ts`: primary AI rewrite endpoint surface (`POST /resumes/ai/bullet-rewrite`) with JWT guard.
- `server/src/jobs/jobs.controller.ts` + `server/src/jobs/jobs.service.ts`: saved-job analysis route (`GET /jobs/:id/analysis`) currently routes through orchestrator service.
- `server/src/parser/parser.controller.ts`: secondary analysis route (`POST /parser/analyze`) with JWT guard.
- `server/src/common/all-exceptions.filter.ts`: shared error response envelope currently used for HTTP exceptions.

### Established Patterns
- Auth is applied at controller/route level with `JwtAuthGuard`; blocked AI behavior must coexist with current auth order.
- Runtime config is read through `ConfigService`; no external feature-flag service exists.
- Error responses are normalized through global exception handling, favoring a shared shape.

### Integration Points
- Add backend flag-read utility/service into server modules handling AI rewrite and any designated AI-protected analysis entrypoints.
- Wire feature-flag gate into selected controller/route guards without bypassing existing JWT auth semantics.
- Align client env contract via `VITE_AI_ENABLED` so UI behavior can match backend availability decisions in later phases.
- Introduce missing `.env.example` files at root/client/server for explicit feature-flag documentation.

</code_context>

<deferred>
## Deferred Ideas

- Runtime feature toggling without restart/rebuild.
- Per-feature or per-user AI flags.
- External managed feature-flag service.

</deferred>

---

*Phase: 82-backend-feature-flag-infrastructure*
*Context gathered: 2026-03-14*
