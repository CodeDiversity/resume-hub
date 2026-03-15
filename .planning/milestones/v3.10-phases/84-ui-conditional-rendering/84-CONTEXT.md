# Phase 84: UI Conditional Rendering - Context

**Gathered:** 2026-03-14
**Status:** Ready for planning

<domain>
## Phase Boundary

Hide AI-related UI elements when AI is disabled while keeping non-AI product workflows fully usable. This phase focuses on conditional rendering and access prevention for AI UI paths, not on adding new capabilities.

</domain>

<decisions>
## Implementation Decisions

### AI entry points in resume builder
- Remove AI rewrite trigger UI entirely when AI is disabled (no disabled button state, no replacement control).
- Do not mount `AiRewriteDialog` at all when AI is disabled.
- Use no replacement messaging for removed AI actions; users continue with normal manual editing flows.
- Prefer `AiFlagWrapper` as the primary guard for AI UI nodes, with direct `useAiEnabled` checks where handler/state guards are needed.

### AI-only secondary UI elements
- Hide AI-specific markers and affordances when AI is disabled (including AI-labeled badges/tooltips/chips tied to rewrite flow).
- Remove AI-labeled copy from rendered UI when AI is disabled rather than showing disabled explanatory text.
- Keep `Tailoring Insights` visible for this phase; only explicit AI rewrite surfaces are hidden.
- Apply a strict sweep to currently reachable AI-only UI in scope, not just the minimum required controls.

### URL and deep-link behavior
- If AI-intent URL/query inputs are present, ignore them and continue in normal non-AI UI state.
- If any dedicated AI route is reached while AI is disabled, route users to the nearest non-AI parent flow.
- Use silent normalization (no snackbar/banner) for blocked AI deep-link paths.
- If stale state attempts to trigger AI actions, no-op and keep users in place.

### Cross-screen consistency rule
- Apply hiding policy across all currently reachable app surfaces in this phase, not only one component.
- Use capability-based classification: hide elements that trigger/manage AI actions or AI-specific results.
- For borderline components, preserve the non-AI core path and remove only the AI-specific affordance.
- Any AI-only navigation entries (current or future) should be hidden when AI is disabled.

### Claude's Discretion
- Exact conditional-rendering composition at each call site as long as behavior matches the decisions above.
- Exact placement of defensive no-op guards in event handlers/state transitions.
- Exact implementation details for URL/query normalization and redirection targets where multiple equivalent non-AI targets exist.

</decisions>

<specifics>
## Specific Ideas

- "All current app surfaces" should follow the same hide policy, not just resume-builder icon hiding.
- Prefer clean non-AI UX over disabled-state noise when AI is off.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/features/feature-flags/useFeatureFlag.ts`: centralized boolean AI flag access for all client components.
- `client/src/features/feature-flags/AiFlagWrapper.tsx`: primary wrapper for declarative AI UI gating.
- `client/src/features/resumes/components/WorkHistorySelector.tsx`: current AI rewrite trigger (`IconButton` + tooltip) to gate/remove.
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`: AI dialog state/orchestration and mounting point for `AiRewriteDialog`.
- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx`: AI-only dialog surface that should not mount when AI is disabled.
- `client/src/routes.tsx`: route table integration point for guarding/normalizing any AI-only destinations.

### Established Patterns
- Feature-flag infra is centralized and fail-closed from Phase 83 (`VITE_AI_ENABLED` strict parsing).
- Wrapper-first conditional rendering pattern already exists and should be reused for consistency.
- Resume builder keeps non-AI core editing flows independent of AI rewrite flow.
- Route definitions are centralized and suitable for explicit redirection/normalization policy.

### Integration Points
- Gate/remove AI trigger nodes in `WorkHistorySelector` and any other reachable AI affordances.
- Guard dialog state and render path in `BuildResumeWorkflow` so AI dialog cannot be opened/mounted when disabled.
- Ensure AI-only visual markers tied to rewrite flow are conditionally hidden by flag.
- Add route/query normalization where needed so deep links cannot reach AI flows when disabled.

</code_context>

<deferred>
## Deferred Ideas

- Explicit "AI is disabled" educational messaging across the app (banner or global notice).
- Per-surface discoverability treatment for hidden AI features (e.g., optional disabled placeholders).

</deferred>

---

*Phase: 84-ui-conditional-rendering*
*Context gathered: 2026-03-14*
