# Phase 128: cover letter integration into build resume flow - Context

**Gathered:** 2026-03-22
**Status:** Ready for planning

<domain>
## Phase Boundary

Integrate cover letter creation into BuildResumeWorkflow as a new optional step. Users can skip via checkbox if they don't want to add a cover letter. This phase does NOT include AI generation — that's Phase 129.

</domain>

<decisions>
## Implementation Decisions

### Integration Location
- **D-01:** New dedicated step in BuildResumeWorkflow (not side panel, not separate route)
- **D-02:** Placed as the last step before "Review & Export" — user completes resume first, then adds cover letter
- **D-03:** Opt-in via checkbox — step can be skipped, not mandatory

### Cover Letter Authoring UX
- **D-04:** Block structure stays: salutation, opening, body[], closing, signature
- **D-05:** Guidance: job-linked keyword prompts from job description analysis (AI-powered but not generative — extracts what to emphasize)
- **D-06:** Example letters shown by category (Technical, Management, Creative) — calibrated expectations, not copy-paste
- **D-07:** User picks a cover letter template (from their existing library) as starting point

### Job Context Available
- **D-08:** Job title + company (always available)
- **D-09:** Job description (parsed from JIMP import — already extracted in Phase 120+)
- **D-10:** User's existing resume bullets (available in draft state)
- **D-11:** Selected template's category/style

### What This Phase Does NOT Include
- AI "Write a draft" — that's Phase 129
- Redesigning the block structure — it stays as-is

### Claude's Discretion
- Exact step UI/UX layout within BuildResumeWorkflow
- How the skip checkbox is presented (collapsed by default? shown as optional?)
- Example letter content — specifics of what human-written examples look like
- Keyword extraction algorithm details

</decisions>

<canonical_refs>
## Canonical References

### Cover Letter System (existing)
- `.planning/phases/120-data-model-backend-crud/120-CONTEXT.md` — Data model, block structure (salutation, opening, body[], closing, signature)
- `.planning/phases/124-personalization-engine/124-CONTEXT.md` — Placeholder substitution ({{company}}, {{jobTitle}}, {{hiringManager}})
- `.planning/phases/125-preview/125-CONTEXT.md` — CoverLetterPreviewModal, preview with highlighting
- `.planning/REQUIREMENTS.md` — CL-01 through CL-06, APP-01 through APP-04, PER-01 through PER-05

### BuildResumeWorkflow
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` — Current 7-stage workflow
- `client/src/features/resumes/hooks/useResumeBuilderDraft.ts` — Draft state management

### Cover Letter Feature (existing)
- `client/src/features/coverLetters/components/TemplateFormDialog.tsx` — Existing authoring UI
- `client/src/features/coverLetters/components/CoverLetterPreviewModal.tsx` — Preview modal
- `client/src/features/coverLetters/coverLetterTemplatesApi.ts` — RTK Query hooks
- `client/src/features/coverLetters/types/coverLetter.d.ts` — CoverLetterContent type

### AI Context (for Phase 129)
- `.planning/REQUIREMENTS.md` — CL-08 deferred: "AI-generated cover letter drafts from job description"

</canonical_refs>

<codebase_context>
## Existing Code Insights

### Reusable Assets
- CoverLetterPreviewModal already exists and is used in Application flow
- RTK Query hooks for cover letter templates: useGetCoverLetterTemplatesQuery, useCreateCoverLetterTemplateMutation, etc.
- BuildResumeWorkflow has a stage-based stepper pattern (STAGES array)
- StepFooterActions component for navigation between stages

### Established Patterns
- New step added to STAGES array: `{id: "cover-letter", label: "Cover Letter"}`
- StepFooterActions pattern for prev/next navigation
- Draft state preserved across stages
- Skip patterns exist elsewhere in the app (optional steps with checkbox)

### Integration Points
- New step component: CoverLetterStep.tsx in `steps/` folder
- Link to existing coverLetterTemplatesApi for template selection
- Uses CoverLetterPreviewModal for preview within the step
- Application context (job) available via initialJobId prop

</codebase_context>

<deferred>
## Deferred Ideas

### Phase 129
- AI "Write a draft" — generates full block structure from template + job context
- Full AI "Help me start" with draft generation (Phase 129 scope)

</deferred>

---
*Phase: 128-cover-letter-integration*
*Context gathered: 2026-03-22*
