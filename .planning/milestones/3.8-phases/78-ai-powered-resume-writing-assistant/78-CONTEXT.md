# Phase 78: AI-Powered Resume Writing Assistant - Context

**Gathered:** 2026-03-13
**Status:** Ready for planning

<domain>
## Phase Boundary

Implement AI-assisted resume writing help focused on improving resume bullets inside the existing resume-building workflow. This phase covers how users invoke AI help, how a suggested rewrite is reviewed and accepted, and the trust boundaries around generated wording. Expanding into broad whole-resume generation, automatic rewriting, or unsupported claim creation stays outside this phase.

</domain>

<decisions>
## Implementation Decisions

### Surface and timing
- The primary home for AI writing help should be inside the existing Resume Builder rather than as a standalone experience elsewhere.
- AI help should be user-invoked, not auto-generated on panel open or on every content change.
- The initial scope should be one bullet at a time rather than batch rewriting multiple bullets or whole sections.
- Target job context should improve suggestions when present, but AI help should still be available without a linked job for general resume-strengthening guidance.

### Suggestion review and acceptance
- Each suggestion should present the original bullet alongside the proposed rewrite so the user can compare them directly.
- The suggested rewrite should remain editable before acceptance rather than forcing an accept-as-is flow.
- Accepting a suggestion should update the current resume draft for review instead of immediately overwriting the user's source bullet library data.
- The original bullet should stay easy to restore during the session so users can back out of a weak rewrite quickly.

### Suggestion quality and trust
- The assistant must never invent metrics, scope, outcomes, or achievements that the user did not provide.
- The writing style should prioritize professional, ATS-friendly resume language over flashy or overly aggressive phrasing.
- Each suggestion should include a short explanation of what improved, such as stronger wording, clearer impact, or better keyword alignment.
- If the assistant cannot confidently improve a bullet, it should say what detail is missing and prompt for more evidence instead of forcing a low-confidence rewrite.

### Claude's Discretion
- Whether the AI entry point appears as an inline action, drawer action, or other builder-local affordance, as long as it stays in the existing resume-building flow.
- Exact wording and visual design for compare views, accept/revert controls, and short rationale text.
- Whether job-analysis surfaces include a lightweight handoff into the builder for AI writing help, provided the builder remains the primary editing surface.
- Exact distinction between "general improvement" and "job-tailored improvement" copy when no target job is attached.

</decisions>

<specifics>
## Specific Ideas

- The experience should feel like a focused writing assistant layered into the current tailoring workflow, not a separate AI product area.
- Users should stay in control of their resume content at every step: request help, compare, edit, accept, or revert.
- The assistant should behave more like a credibility-preserving editor than a hype generator.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`: already owns the main builder flow, draft state, save/export boundaries, and create-bullet/create-skill dialogs.
- `client/src/features/resumes/components/build-resume/TailoringPanel.tsx`: existing side-panel pattern for job-aware resume improvements is the clearest UI anchor for Phase 78.
- `client/src/features/jobs/components/EnhancedSuggestionItem.tsx`: already presents actionable suggestion cards with explicit handoff into the builder.
- `client/src/features/jobs/components/JobAnalysisView.tsx`: existing job-analysis screen is a natural upstream launch point, but currently hands off into the builder rather than editing content in place.
- `client/src/features/resumes/components/BulletSelector.tsx`: current single-bullet and selected-bullet workflow shows the app already treats bullet selection as a deliberate user action.
- `server/src/analysis/job-analysis-orchestrator.service.ts` and `server/src/parser/parser.service.ts`: existing analysis services already assemble profile/job context and return structured suggestions, offering a pattern for server-side orchestration without yet providing generative rewrites.

### Established Patterns
- Resume editing remains inside the builder with explicit user actions rather than silent automatic persistence.
- Tailoring features already use job context when available, but the builder can still operate without a linked job.
- The product already favors explainable suggestions and clear rationale in job-analysis surfaces.
- Source profile content and draft resume content are meaningfully separate, which supports applying AI rewrites into the draft without mutating the underlying library immediately.

### Integration Points
- New AI rewrite actions should attach to the builder draft flow rather than bypassing `useResumeBuilder` and existing save behavior.
- Any AI-generated bullet acceptance should feed into the draft content path used by the builder, not directly into permanent bullet-library mutation unless a later phase changes that rule.
- Job-aware prompting or context gathering should reuse the same selected job identity already available to the builder and tailoring panel.
- Planner should preserve current resume-builder safety patterns, including explicit save boundaries and reversible in-session edits.

</code_context>

<deferred>
## Deferred Ideas

- Batch rewriting multiple bullets at once.
- Whole-section or whole-resume AI rewriting.
- Auto-generating suggestions on open or after every content change.
- Offering multiple rewrite variants per bullet by default.
- Writing accepted AI output back into the bullet library automatically.
- Any assistant behavior that fabricates achievements or inferred metrics.

</deferred>

---

*Phase: 78-ai-powered-resume-writing-assistant*
*Context gathered: 2026-03-13*
