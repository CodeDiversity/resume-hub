# Phase 73: Selection & Preview UI - Context

**Gathered:** 2026-03-11
**Status:** Ready for planning

<domain>
## Phase Boundary

Implement the template selection gallery, styling controls, and live preview experience inside the Resume Builder. This phase covers how users choose between the existing `classic`, `modern`, and `minimal` templates, how they adjust color and font, and how those changes are previewed before save/export. Building new templates, changing the styling data model, PDF parity, and public resume rendering remain outside this phase.

</domain>

<decisions>
## Implementation Decisions

### Template gallery flow
- Template selection should live in the existing `Review & Export` part of the builder rather than as an always-visible control or a brand-new step.
- The gallery should be lightweight: each option shows a thumbnail preview plus the template name, not a dense comparison card.
- The selected template should have a strong visual selected state so the active choice is unmistakable.
- Clicking a template card should apply it immediately and update the preview without a second confirmation step.

### Styling controls
- Template, color, and font controls should appear together in one styling panel rather than being scattered across separate UI regions.
- Color selection should be guided by preset swatches, but users must also have a custom hex path available.
- Font selection should use a compact dropdown that previews each option in its own typeface.
- The initial font list should feel short and curated rather than exhaustive.

### Live preview behavior
- On desktop, the styling controls and preview should appear side by side so users can iterate quickly.
- On mobile, preview should be opened from a clear preview button into a full-screen or tall overlay/sheet.
- Template, color, and font changes should appear in the preview instantly.
- When preview space is constrained, it should prioritize showing the full resume page scaled down rather than zooming into only the top section.

### Save and reset experience
- Styling changes should update the live preview immediately, but persistence should remain explicit through save/export rather than auto-saving every styling change.
- Reset remains a visible secondary action and should restore template, color, and font together back to the default styling baseline.
- Triggering reset should happen immediately and then provide an undo toast rather than requiring a confirmation modal first.
- If styling changes are unsaved, the UI should show a clear saved/unsaved draft signal.
- If the user tries to leave with unsaved styling changes, the builder should warn before navigation so styling edits are not lost silently.

### Claude's Discretion
- Exact visual treatment of the gallery selected state, swatches, and saved/unsaved indicator.
- Exact helper copy, field labels, and toast wording.
- Exact responsive breakpoint behavior for when the side-by-side preview collapses into the mobile preview trigger.
- Exact composition of the curated font list, so long as it stays within the ATS-safe supported set.

</decisions>

<specifics>
## Specific Ideas

- The styling experience should feel like a fast chooser, not a research-heavy template comparison flow.
- Users should finish resume content first, then make presentation decisions near final review.
- The styling UI should stay guided and manageable even though custom color is allowed.
- Preview should make template-level differences obvious at a glance, especially through whole-page framing.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`: already owns the builder step flow, preview open state, save/export actions, and is the primary host for the new styling UI.
- `client/src/features/resumes/components/build-resume/steps/ReviewExportStep.tsx`: current end-of-flow review surface already contains preview/save/export controls and is the natural insertion point for gallery and styling controls.
- `client/src/features/resumes/components/ResumePreview.tsx`: existing preview dialog provides the current user-facing preview entry point and highlights the gap between today's static preview and the new real-time styling experience.
- `client/src/features/resumes/components/ResumePDF.tsx`: already routes resume data through the template registry and accepts `templateId`, `themeColor`, and `fontFamily`, making it the core rendering surface for live style preview.
- `client/src/features/resumes/utils/templateRegistry.ts`: locks the available template IDs to `classic`, `modern`, and `minimal` with a fallback to `classic`.
- `shared/src/resumes.schema.ts` and `shared/src/resume-template-config.ts`: already define the allowed template IDs, ATS-safe font list, default styling baseline, and hex-color validation rules.

### Established Patterns
- Resume styling is persisted on the resume record itself, not as a user-global preference.
- Invalid styling values are normalized back to the system defaults rather than failing the resume load path.
- The current builder flow expects explicit save/export actions instead of silent persistence for every edit.
- The current preview experience is modal/on-demand, so Phase 73 will be an intentional UX expansion rather than a greenfield feature.

### Integration Points
- `useResumeBuilder`/`saveDraft` in `client/src/features/resumes/hooks/useResumeBuilder.ts` is the existing persistence path for builder changes and should remain the save boundary unless planning proves otherwise.
- The builder's `Review & Export` experience is where preview, save, and export currently converge, so styling selection should connect there first.
- `ResumePreview.tsx` and/or a new preview-specific presentation component will need to consume the same `templateId`, `themeColor`, and `fontFamily` choices that `ResumePDF.tsx` already accepts.
- Any new controls should stay aligned with the shared validation contract for template IDs, allowed fonts, and valid hex colors.

</code_context>

<deferred>
## Deferred Ideas

- Adding more templates beyond `classic`, `modern`, and `minimal`.
- Advanced comparison flows with expanded per-template descriptions or separate detail pages.
- Spacing controls, section reordering enhancements, or other advanced customization beyond template/color/font.
- PDF output fidelity and public resume styling parity, which belong to Phase 74.

</deferred>

---

*Phase: 73-selection-preview-ui*
*Context gathered: 2026-03-11*
