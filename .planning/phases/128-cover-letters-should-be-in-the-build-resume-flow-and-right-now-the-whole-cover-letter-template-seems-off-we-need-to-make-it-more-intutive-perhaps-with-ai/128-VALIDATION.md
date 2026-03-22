---
phase: 128
slug: cover-letter-integration-into-build-resume-flow
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-22
---

# Phase 128 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest for client, Jest for server via root CI scripts |
| **Config file** | `client/vitest.config.ts` |
| **Quick run command** | `cd client && npm run test:run -- BuildResumeWorkflow` |
| **Full suite command** | `npm run test:ci` |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd client && npm run test:run -- BuildResumeWorkflow`
- **After every plan wave:** Run `npm run test:ci`
- **Before `$gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 128-01-01 | 01 | 0 | BRW-01 / BRW-02 draft plumbing | unit | `cd client && npm run test:run -- builderSlice --reporter=dot` | ✅ existing | ⬜ pending |
| 128-01-02 | 01 | 0 | BRW-01 workflow stage insertion | integration | `cd client && npm run test:run -- BuildResumeWorkflow --reporter=dot` | ✅ existing | ⬜ pending |
| 128-01-03 | 01 | 0 | workflow-regression-coverage | integration | `cd client && npm run test:run -- BuildResumeWorkflow.job-context BuildResumeWorkflow.a11y --reporter=dot` | ✅ existing | ⬜ pending |
| 128-02-01 | 02 | 0 | BRW-02 shared-editor-extraction | integration | `cd client && npm run test:run -- TemplateFormDialog --reporter=dot` | ✅ existing | ⬜ pending |
| 128-02-02 | 02 | 0 | BRW-02 generic-preview-renderer | integration | `cd client && npm run test:run -- CoverLetterPreviewModal --reporter=dot` | ✅ existing | ⬜ pending |
| 128-02-03 | 02 | 0 | shared-component-regression | integration | `cd client && npm run test:run -- TemplateFormDialog CoverLetterPreviewModal --reporter=dot` | ✅ existing | ⬜ pending |
| 128-03-01 | 03 | 1 | BRW-01 checkbox-driven optional step | integration | `cd client && npm run test:run -- CoverLetterStep --reporter=dot` | ❌ W0 | ⬜ pending |
| 128-03-02 | 03 | 1 | BRW-03 job-linked-guidance-and-preview | integration | `cd client && npm run test:run -- CoverLetterStep CoverLetterPreviewModal --reporter=dot` | ❌ W0 | ⬜ pending |
| 128-03-03 | 03 | 1 | final-builder-integration | integration | `cd client && npm run test:run -- BuildResumeWorkflow BuildResumeWorkflow.a11y CoverLetterStep --reporter=dot` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/resumes/components/build-resume/steps/CoverLetterStep.tsx` — placeholder in Plan 01, final experience in Plan 03
- [ ] `client/src/features/resumes/components/build-resume/steps/__tests__/CoverLetterStep.test.tsx` — new focused step coverage for Phase 128
- [ ] `client/src/features/coverLetters/components/CoverLetterContentFields.tsx` — shared authoring primitive extracted in Plan 02
- [ ] `client/src/features/coverLetters/components/CoverLetterPreviewContent.tsx` — shared preview primitive extracted in Plan 02
- [ ] Root validation commands stay mandatory: `npm run lint:ci` and `npm run test:ci`

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| In-builder cover letter flow feels intuitive and clearly optional | workflow enhancement | UX judgment and copy clarity require human review | Walk the builder with and without enabling the cover-letter step; confirm skip affordance, helper text, and step placement feel natural |
| Example letter cards calibrate expectations without reading as generated content | non-generative guidance | Product judgment on tone/content quality | Review each category example in the UI and verify it reads as guidance, not auto-generated output |
| Job-linked prompts are useful when a job is selected and degrade gracefully when no job is selected | job-aware guidance | Empty-state quality and usefulness are hard to assert fully in automation | Validate both cases manually in the builder and confirm messaging matches the chosen scope boundary |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
