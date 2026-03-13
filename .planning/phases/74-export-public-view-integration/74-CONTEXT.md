# Phase 74: Export & Public View Integration - Context

**Gathered:** 2026-03-11
**Status:** Ready for planning

<domain>
## Phase Boundary

Finalize the styled PDF export and public resume experience so a resume's selected template, color, and font are honored outside the builder. This phase covers the download output and the public resume link presentation. Adding new styling controls, changing the template set, or expanding public-sharing permissions beyond the existing public/private toggle stays outside this phase.

</domain>

<decisions>
## Implementation Decisions

### Public content exposure
- Public resumes should remain privacy-safe by default even after styled templates ship.
- The public link should show the resume owner's full name and email address only.
- Phone number and street address should stay off the public resume page and public PDF by default.
- Resume content sections, projects, skills, education, training, and selected work history remain visible as part of the public resume itself.

### Public page framing
- The public resume route should feel like a minimal standalone resume page rather than a dashboard-like product screen.
- Surrounding chrome should stay lightweight so the styled resume remains the focal point.
- The page should avoid app-specific metadata such as internal resume labels, target-job badges, or other builder-oriented context.
- A lightweight action area is acceptable as long as it does not compete visually with the resume.

### Download behavior
- Public visitors should have a single clear `Download PDF` action.
- The public download should use the same selected template, theme color, and font as the public resume view.
- Share/copy-link controls should remain owner-side in the authenticated dashboard flow rather than appearing on the public page for visitors.
- Download should feel like a direct asset action, not a multi-step export workflow.

### Availability and trust signals
- If a public resume is unavailable, the page should use neutral messaging that does not reveal whether the slug is invalid or the resume was made private.
- The public experience should feel polished and intentional enough that the viewer trusts the downloaded PDF matches what they saw on the page.
- Styling parity matters more than adding extra marketing or product copy around the public resume.

### Claude's Discretion
- Exact wording for the public download button, unavailable state, and any small helper copy.
- Exact visual treatment of the lightweight action area around the public resume.
- Whether the public page renders directly from the PDF pipeline, a shared HTML renderer, or another parity-safe approach, so long as the selected template styling is preserved.
- Exact filename format for downloaded public PDFs.

</decisions>

<specifics>
## Specific Ideas

- The public link should behave more like a clean shared document than a mini marketing page.
- Visitors should immediately understand that the shared resume is the primary content and that `Download PDF` gives them the same styled artifact.
- Privacy-safe sharing is still part of the product promise, so styling parity should not come from exposing more personal data than the public flow needs.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `client/src/features/resumes/components/ResumePDF.tsx`: already accepts `templateId`, `themeColor`, and `fontFamily`, and is the most direct path to style-consistent PDF output.
- `client/src/features/resumes/components/PublicResumeView.tsx`: existing public route already handles fetch/load/error states and exposes a `Download PDF` action, making it the primary client integration point for this phase.
- `client/src/features/resumes/utils/resumeRenderModel.ts`: current shared render-model builder can keep section ordering and selected content consistent across builder, export, and public view surfaces.
- `server/src/resumes/public-resumes.controller.ts`: current public-resume payload already gates access behind `isPublic` and slug lookup, making it the main server contract surface for Phase 74.
- `client/src/pages/Dashboard.tsx`: existing public/private toggle and copy-link toast already define the owner-side sharing flow, so public visitors do not need separate share controls.

### Established Patterns
- Resume styling is stored on the resume record itself and should remain the single source of truth for template, color, and font choices.
- The dashboard already treats link sharing as an authenticated owner action, while the public route is a consumption surface.
- Prior phases separated private builder behavior from public sharing behavior; Phase 74 should preserve that distinction while tightening visual parity.
- Public sharing in this product is privacy-aware, so public-facing rendering should not automatically inherit every possible private contact field.

### Integration Points
- The public-resume API response needs to expose the styling fields required for parity with the selected template.
- The public page and public PDF download path both need to consume the same styling-aware data contract.
- Builder export and public download should converge on the same styling output assumptions so template drift is not reintroduced after Phase 73.
- Any public-view rendering changes must stay compatible with the existing `/public/resumes/:slug` route and `isPublic` visibility toggle.

</code_context>

<deferred>
## Deferred Ideas

- Per-field public visibility controls such as toggling phone or address independently.
- Public share analytics, view counts, or engagement tracking.
- Additional public-page actions beyond the single download affordance.
- Marketing or profile-page enhancements around the shared resume route.

</deferred>

---

*Phase: 74-export-public-view-integration*
*Context gathered: 2026-03-11*
