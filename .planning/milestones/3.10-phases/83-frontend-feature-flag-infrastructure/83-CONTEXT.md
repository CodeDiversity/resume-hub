# Phase 83: Frontend Feature Flag Infrastructure - Context

**Gathered:** 2026-03-14
**Status:** Ready for planning

<domain>
## Phase Boundary

Establish centralized client-side AI feature-flag infrastructure by introducing a shared `useFeatureFlag` hook and reusable `<AiFlagWrapper>` component. This phase defines flag access contracts and safe usage patterns, but does not complete broad AI UI hiding work (that belongs to Phase 84).

</domain>

<decisions>
## Implementation Decisions

### Hook contract and ownership
- Build a generic typed hook contract now (AI first), with boolean-first usage ergonomics for consumers.
- Centralize frontend flag metadata/defaults in a single flag config module instead of scattering logic across components.
- Parse `VITE_AI_ENABLED` with strict semantics: only case-insensitive `true` enables AI; all other/missing/invalid values disable AI.
- Resolve the normalized client AI flag once at module load and reuse it across hook calls.

### Wrapper behavior contract
- `<AiFlagWrapper>` should default to rendering `null` when AI is disabled.
- Wrapper should support an optional custom fallback prop for contexts that need explicit replacement UI.
- Prefer children-based composition (`<AiFlagWrapper fallback={...}>...</AiFlagWrapper>`) over render props/HOC patterns.
- Treat wrapper as the default guard pattern for AI-facing UI, while allowing direct hook use for non-visual conditional logic.

### Frontend/backend alignment semantics
- Frontend should fail closed by default to prevent accidental AI exposure on misconfigured builds.
- If frontend appears enabled but backend returns `AI_DISABLED`, UX should degrade gracefully and transition toward non-AI state on subsequent render paths.
- Add diagnostics for missing/invalid flag values as development-only warnings (quiet in production).
- Carry forward Phase 82 intent that frontend and backend env contracts should align on default behavior to avoid mismatched availability.

### Rollout boundary for this phase
- Phase 83 should include infrastructure plus one pilot usage to validate ergonomics, not broad AI UI migration.
- Place files in a dedicated frontend feature-flags module (not inside resumes-specific folders).
- Provide barrel exports for stable import paths.
- Testing depth for this phase: unit tests + lightweight wrapper component tests; broader UI conditional rendering coverage remains Phase 84.

### Claude's Discretion
- Exact API naming between `useFeatureFlag('ai')` and any convenience alias (e.g., `useAiEnabled`) as long as generic-first + boolean-first ergonomics are preserved.
- Exact development warning message text and logging utility placement.
- Exact pilot integration location, as long as it proves hook/wrapper usage without pulling in full Phase 84 scope.
- Exact file split inside the feature-flags module (`config`, `hook`, `wrapper`, `index`) as long as discoverability and ownership remain clear.

</decisions>

<specifics>
## Specific Ideas

- Keep Phase 83 focused on infrastructure contracts, not complete AI surface migration.
- Prioritize low-friction call sites: boolean-first reads and simple wrapper usage in JSX.
- Build a reusable pattern now so future flags can follow the same module shape.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/features/auth/components/ProtectedRoute.tsx`: established wrapper-style component pattern for conditional rendering with children.
- `client/src/features/resumes/components/WorkHistorySelector.tsx`: active AI entry-point (`onAiRewrite` button) suitable as a pilot wrapper/hook integration site.
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`: central orchestration point where AI dialog wiring currently lives and can consume centralized flag state.
- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx`: AI-specific dialog surface likely to be gated by shared flag infra in later phase rollout.

### Established Patterns
- Client runtime configuration is currently read from `import.meta.env.VITE_*` constants in service modules.
- Codebase favors named exports and feature-based module grouping.
- Conditional UI behavior is commonly handled directly in React component trees without external flag providers.
- AI functionality is currently concentrated in resume-builder flows, giving a clear initial pilot area.

### Integration Points
- Add dedicated module under `client/src/features/feature-flags/` for config, hook, wrapper, and barrel exports.
- Connect pilot usage to an existing AI UI path (e.g., builder/WorkHistorySelector flow) to validate ergonomics.
- Keep rollout contract compatible with backend `AI_DISABLED` responses introduced in Phase 82.
- Leave broad conditional rendering rollout of all AI UI affordances for Phase 84.

</code_context>

<deferred>
## Deferred Ideas

- Runtime flag toggling without rebuild.
- Multi-flag admin/targeting system and per-user rollout controls.
- Broad phase-wide AI UI migration beyond one pilot integration in this phase.

</deferred>

---

*Phase: 83-frontend-feature-flag-infrastructure*
*Context gathered: 2026-03-14*
