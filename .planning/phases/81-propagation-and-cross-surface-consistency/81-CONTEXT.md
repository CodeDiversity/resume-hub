# Phase 81: Propagation and Cross-Surface Consistency - Context

**Gathered:** 2026-03-14
**Status:** Ready for planning

<domain>
## Phase Boundary

Ensure that once an AI rewrite is explicitly saved globally, the canonical bullet text propagates consistently across all resume surfaces that consume that bullet. This phase covers parity across builder reopen flows, in-app preview, PDF export, and public resume rendering, plus regression coverage for reload and render-path consistency. It does not add new save semantics, ownership rules, or live push sync.

</domain>

<decisions>
## Implementation Decisions

### Surface parity scope and timing
- Phase 81 signoff requires parity across all four surfaces: builder reopen, in-app preview, PDF export, and public resume view.
- After successful global save, current builder session should reflect the update immediately.
- Other pages/tabs/sessions and public view can converge on normal refetch or reload (no live push requirement).
- Public resume freshness guarantee is: latest canonical content on page load; no in-session live-update promise.

### Draft-vs-canonical visibility rules
- Unsaved draft rewrite text remains builder-local only.
- Preview, export, and public surfaces must remain canonical until explicit `Save Globally` succeeds.
- Reopened resume after successful global save should show canonical text only; prior draft override is treated as resolved.

### Reload merge behavior
- If stale local override state is detected for a bullet with newer canonical text, auto-discard stale override and render canonical text.
- Failed-save draft text is recoverable only within the active dialog/session; full reload returns to canonical server state.
- Multi-tab behavior remains refetch/reload-based convergence (no forced live synchronization).

### Verification bar for phase completion
- Required end-to-end journey: global save -> reopen builder -> verify preview -> verify export -> verify public resume.
- Coverage must include duplicate `bulletIds` and missing/deleted bullet references to ensure deterministic parity.
- Verification depth should include unit + component + targeted integration tests (not unit-only, not E2E-only).
- When selected bullet IDs no longer resolve, all surfaces should omit unresolved bullets consistently (no placeholder-only divergence).

### Claude's Discretion
- Exact wording of any informational notices when stale local override state is auto-discarded.
- Exact test file split and naming across unit/component/integration layers, as long as required scenarios are covered.
- Exact invalidation/refetch trigger wiring, as long as timing and parity guarantees above are preserved.

</decisions>

<specifics>
## Specific Ideas

- "Propagation complete" means the same canonical bullet text appears across builder reopen, in-app preview, export output, and public resume render.
- Trust boundary from Phase 80 remains intact: draft text is not treated as globally persisted content.
- Public resume should be fresh on load without introducing live streaming or cross-tab push complexity.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/features/resumes/utils/resumeRenderModel.ts`: shared render model used by preview/PDF/public flows; primary parity anchor.
- `client/src/features/resumes/components/ResumePreview.tsx`: in-app preview surface that already consumes `buildResumeRenderModel`.
- `client/src/features/resumes/components/ResumePDF.tsx`: export rendering surface using same render model and template registry.
- `client/src/features/resumes/components/PublicResumeView.tsx`: public surface that fetches resume payload and renders via shared model/template registry.
- `client/src/features/resumes/hooks/useResumeBuilder.ts`: canonical global save orchestration (`saveBullet`), refresh path, and override cleanup.
- `client/src/features/resumes/components/WorkHistorySelector.tsx`: current draft/saved marker behavior and bullet row display semantics.

### Established Patterns
- Canonical persistence uses bullet update path (`PATCH /bullets/:id`) with ownership/concurrency controls.
- Render parity is centralized through `buildResumeRenderModel`, including dedupe and missing-ID filtering behavior.
- Save boundary is explicit and trust-preserving: draft override state exists pre-save; canonical data is authoritative post-save.
- Cross-session convergence currently relies on normal data refetch/reload, not live push.

### Integration Points
- Ensure all relevant surfaces continue routing bullet display through shared render-model logic for parity.
- Verify reload/refetch paths clear stale overrides and prefer canonical bullet payloads after successful save.
- Align public resume backend payload and client render path with canonical bullet source semantics.
- Extend tests around `resumeRenderModel`, builder reload flows, and public/export surfaces to enforce parity contract.

</code_context>

<deferred>
## Deferred Ideas

- Real-time cross-tab or cross-session live bullet update push.
- Persisting failed-save draft rewrite text across full page reload.
- New user-facing placeholder behavior for unresolved bullet IDs.

</deferred>

---

*Phase: 81-propagation-and-cross-surface-consistency*
*Context gathered: 2026-03-14*
