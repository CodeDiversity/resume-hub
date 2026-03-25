---
phase: 128-cover-letters-should-be-in-the-build-resume-flow-and-right-now-the-whole-cover-letter-template-seems-off-we-need-to-make-it-more-intutive-perhaps-with-ai
verified: 2026-03-23T01:36:27Z
status: passed
score: 3/3 must-haves verified
gaps: []
---

# Phase 128: Cover Letter Integration Into Build Resume Flow Verification Report

**Phase Goal:** Integrate cover letter creation into `BuildResumeWorkflow` as an optional step, let users start from saved templates and edit structured block content, and provide job-linked guidance without auto-writing the letter.
**Verified:** 2026-03-23T01:36:27Z
**Status:** passed
**Score:** 3/3 must-haves verified

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Build Resume now includes an optional cover-letter step that can be skipped via explicit checkbox without blocking export | VERIFIED | `BuildResumeWorkflow.tsx` inserts `cover-letter` before `review-export` at lines 71-80 and updates the workflow copy at lines 555-559. `CoverLetterStep.tsx` renders the checkbox and skip-state alert at lines 229-250. `BuildResumeWorkflow.test.tsx` verifies the step appears before review/export at lines 362-380. |
| 2 | Users can start from a saved cover-letter template, edit the structured salutation/opening/body/closing/signature blocks, and save the working copy as a new template | VERIFIED | `CoverLetterStep.tsx` hydrates builder state from the selected template at lines 144-171, reuses structured fields at lines 340-356, and saves via create-template semantics at lines 173-215 and 414-421. `CoverLetterContentFields.tsx` provides the shared structured editor, including repeatable body sections, at lines 61-211. `CoverLetterStep.test.tsx` verifies template hydration and save-as-new behavior at lines 119-202. |
| 3 | The cover-letter builder surfaces job-linked prompts/examples and preview personalization, while explicitly staying non-generative | VERIFIED | `CoverLetterStep.tsx` derives keyword prompts from the selected job at lines 76-97, tells the user it "does not auto-write the letter" at lines 260-261, renders prompt/example panels at lines 363-393, and shows a live personalized preview at lines 396-408. `CoverLetterPreviewContent.tsx` performs placeholder substitution and missing-placeholder highlighting at lines 43-99. |

**Score:** 3/3 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` | Workflow includes cover-letter stage and renders builder step | VERIFIED | Stage list includes `cover-letter`, workflow copy mentions optional cover letters, and the step is rendered in-flow. |
| `client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx` | Builder-native step for optional authoring, guidance, preview, and save flow | VERIFIED | Step owns the checkbox gate, template selection, structured editing, job prompts, preview, and create-template save action. |
| `client/src/features/coverLetters/components/CoverLetterContentFields.tsx` | Shared structured editor primitive | VERIFIED | Reused by both template-library flows and the builder step with body add/remove support. |
| `client/src/features/coverLetters/components/CoverLetterPreviewContent.tsx` | Shared preview renderer primitive | VERIFIED | Reused preview content handles substitution, missing-placeholder alerts, and optional download gating. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `BuildResumeWorkflow.tsx` | `CoverLetterStep.tsx` | Step render branch + draft props | WIRED | Workflow passes `draft.coverLetter`, `actions.updateCoverLetterDraft`, and `selectedJob` into the step. |
| `CoverLetterStep.tsx` | `CoverLetterContentFields.tsx` | Shared structured editor | WIRED | Builder step delegates all block editing to the shared fields component. |
| `CoverLetterStep.tsx` | `CoverLetterPreviewContent.tsx` | Shared live preview | WIRED | Builder step renders the preview with selected-job personalization values. |
| `TemplateFormDialog.tsx` | `CoverLetterContentFields.tsx` | Shared template-library editor reuse | WIRED | Template dialog now consumes the same structured fields component used by the builder. |
| `CoverLetterPreviewModal.tsx` | `CoverLetterPreviewContent.tsx` | Shared preview reuse | WIRED | Existing modal wraps the extracted preview component, keeping preview logic consistent. |

### Requirements Coverage

| Requirement | Description | Status | Evidence |
|-------------|-------------|--------|----------|
| BRW-01 | User can include or skip cover-letter authoring inside Build Resume via explicit checkbox | SATISFIED | `CoverLetterStep.tsx` lines 229-250; `BuildResumeWorkflow.test.tsx` lines 362-380; `BuildResumeWorkflow.a11y.test.tsx` lines 204-223 |
| BRW-02 | User can start from an existing cover-letter template and edit structured block content before review/export | SATISFIED | `CoverLetterStep.tsx` lines 144-171 and 340-356; `CoverLetterContentFields.tsx` lines 61-211; `CoverLetterStep.test.tsx` lines 119-202; `TemplateFormDialog.test.tsx` lines 75-177 |
| BRW-03 | Build Resume cover-letter authoring shows job-linked prompts/examples without auto-generating the letter body | SATISFIED | `CoverLetterStep.tsx` lines 76-97, 260-261, and 363-408; `CoverLetterPreviewContent.tsx` lines 43-99; `CoverLetterStep.test.tsx` lines 119-149 |

### Validation Run

- `npm run test:ci` — passed
- `npm run lint:ci` — fails due pre-existing repo issues outside Phase 128 (`ApplicationForm.tsx` React Compiler warning plus older cover-letter/template lint debt)
- Phase-128 targeted tests and scoped eslint checks passed during execution

### Anti-Patterns Found

None blocking Phase 128 completion.

Known non-phase-specific repo lint debt remains outside the changed Phase 128 files.

### Human Verification Required

| Test | What to do | Expected |
|------|------------|----------|
| Builder UX pass | Walk through Build Resume with and without a selected job | Cover-letter step can be skipped cleanly, guidance appears when job context exists, and preview feels readable in the full layout |

### Gaps Summary

No functional gaps found for Phase 128 scope. Phase 129 remains the follow-up for optional AI assistance rather than builder-integrated prompt guidance.

---

_Verified: 2026-03-23T01:36:27Z_
_Verifier: Codex_
