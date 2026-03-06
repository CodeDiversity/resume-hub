# Phase 53: Canonical Analysis Contract & Orchestration - Context

**Gathered:** 2026-03-06
**Status:** Ready for planning

<domain>
## Phase Boundary

Make saved-job analysis resolve through one canonical server-backed contract and one orchestration path so the same saved job yields the same analysis structure and score semantics regardless of entry route, refresh, or navigation path. This phase is about contract and orchestration convergence for saved-job analysis only; it does not add new analysis capabilities or expand the product scope beyond the roadmap criteria.

</domain>

<decisions>
## Implementation Decisions

### Canonical saved-job contract
- `GET /jobs/:id/analysis` is the long-term canonical saved-job analysis contract.
- Phase 53 must remove separate saved-job contract semantics across supported routes; migration-only seams may remain temporarily, but they cannot define their own saved-job analysis behavior.

### Stability across route transitions
- The same saved job should preserve one analysis structure and one score-semantic model across repeated fetches, refreshes, and route-origin transitions.
- Reliability here means convergence of behavior for the same saved job, not a broader redesign of user-facing loading or error UX.

### Migration seam posture
- Legacy saved-job analysis entry points may remain only as compatibility seams during migration.
- Whether the migration seam returns the exact canonical payload or delegates through a thin adapter is left open to planning, provided roadmap success criteria remain fully satisfied and no separate long-term behavior survives.

### Claude's Discretion
- How strict the migration seam should be during rollout, as long as it does not preserve separate saved-job semantics.
- Whether saved-job analysis is recomputed on every fetch or stabilized behind an explicit refresh boundary, as long as repeated access remains reliable and semantics stay consistent.
- Exact contract-sharing mechanics between client, server, and tests.
- Exact parity-test shape, fixture design, and orchestration boundaries.

</decisions>

<specifics>
## Specific Ideas

- Preserve the richer explainable analysis structure established in Phase 48 rather than shrinking back to the older parser compatibility shape.
- Treat this as convergence work first: unify contract ownership and orchestration before pursuing additional analysis-quality upgrades in later phases.
- Prefer the strictest convergence path that removes route-defined drift without introducing new infrastructure.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `server/src/jobs/jobs.service.ts`: already exposes `analyzeJob(id, userId)` behind `GET /jobs/:id/analysis`, but currently owns one copy of saved-job orchestration.
- `server/src/parser/parser.service.ts`: already exposes `analyzeSavedJobDescription(jobId, userId)` and the pure `analyzeJobDescription(...)` engine, but currently duplicates saved-job loading/orchestration.
- `server/src/parser/parser.controller.ts`: legacy saved-job entry point that still delegates through parser-domain APIs.
- `client/src/features/jobs/jobsApi.ts`: existing RTK Query entry point for canonical saved-job analysis fetches.
- `client/src/services/parser.ts`: legacy client-side parser service that still remaps the response into a compatibility-oriented shape.
- `.planning/phases/53-canonical-analysis-contract-orchestration/53-RESEARCH.md`: research already recommends one shared schema and one saved-job orchestrator.

### Established Patterns
- Prior phases already established explainable analysis fields such as `score`, `summary`, `matched`, `missing`, `suggestions`, and `breakdown`; Phase 53 should converge delivery of that shape rather than redefine the analysis model.
- The repo already uses shared schema ownership for other domains, and Phase 46 reinforced shared-contract direction as a project-level pattern.
- Server logic follows thin-controller, service/provider orchestration patterns under NestJS.
- Client analysis fetching already has an RTK Query path for `/jobs/:id/analysis`, while the legacy parser path still survives as a separate fetch-and-remap seam.

### Integration Points
- `server/src/jobs/jobs.controller.ts` and `JobsService.analyzeJob(...)` are the canonical saved-job analysis delivery path to stabilize.
- `server/src/parser/parser.controller.ts` and `ParserService.analyzeSavedJobDescription(...)` are the migration seam that must stop defining separate saved-job behavior.
- Shared contract ownership likely belongs in `shared/` so both server and client consume one schema source.
- Contract and parity verification should land in server-side route/service tests and any shared fixtures needed to prove repeated-fetch and route-transition consistency.

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 53-canonical-analysis-contract-orchestration*
*Context gathered: 2026-03-06*
