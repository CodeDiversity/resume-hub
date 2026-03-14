---
phase: 73
slug: selection-preview-ui
status: draft
nyquist_compliant: false
wave_0_complete: true
created: 2026-03-11
---

# Phase 73 — Validation Strategy

> Per-phase validation contract for Selection & Preview UI execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | jest 29.x + React Testing Library |
| **Config file** | `client/package.json` |
| **Quick run command** | `cd client && npm test -- --run <targeted test files>` |
| **Full suite command** | `npm run lint:ci && npm run test:ci` |
| **Estimated runtime** | ~120 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd client && npm test -- --run <targeted test files>`
- **After every plan wave:** Run `npm run lint:ci && npm run test:ci`
- **Before `$gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 120 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 73-01-01 | 01 | 1 | TPL-11 | unit | `cd client && npm test -- --run src/features/resumes/redux/builderSlice.test.ts src/features/resumes/hooks/__tests__/useResumeBuilderDraft.test.tsx` | ✅ | ⬜ pending |
| 73-01-02 | 01 | 1 | TPL-11 | integration | `cd client && npm test -- --run src/features/resumes/components/ResumePDF.test.tsx src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.test.tsx` | ✅ | ⬜ pending |
| 73-01-03 | 01 | 1 | TPL-11 | unit | `cd client && npm test -- --run src/features/resumes/components/ResumePDF.test.tsx src/features/resumes/utils/templateRegistry.test.ts` | ✅ | ⬜ pending |
| 73-01-04 | 01 | 1 | TPL-11 | full-suite | `npm run lint:ci && npm run test:ci` | ✅ | ⬜ pending |
| 73-02-01 | 02 | 2 | TPL-08, TPL-09, TPL-10 | component | `cd client && npm test -- --run src/features/resumes/components/build-resume/__tests__/TemplateGallery.test.tsx src/features/resumes/components/build-resume/__tests__/ResumeStyleControls.test.tsx src/features/resumes/components/build-resume/steps/ReviewExportStep.test.tsx` | ✅ | ⬜ pending |
| 73-02-02 | 02 | 2 | TPL-11 | integration | `cd client && npm test -- --run src/features/resumes/components/__tests__/ResumePreview.test.tsx src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.test.tsx` | ✅ | ⬜ pending |
| 73-02-03 | 02 | 2 | TPL-09, TPL-10, TPL-11 | integration | `cd client && npm test -- --run src/features/resumes/components/build-resume/steps/ReviewExportStep.test.tsx src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.test.tsx src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.a11y.test.tsx` | ✅ | ⬜ pending |
| 73-02-04 | 02 | 2 | TPL-08, TPL-09, TPL-10, TPL-11 | full-suite | `npm run lint:ci && npm run test:ci` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] Existing builder, preview, Redux, and component test infrastructure already covers the phase.
- [x] Existing root CI commands provide full lint/test coverage without adding new framework setup.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Desktop side-by-side preview keeps the whole page legible while style controls remain usable | TPL-11 | Visual framing and page legibility are difficult to assert meaningfully in jsdom | Open Review & Export on a desktop viewport, change template/color/font, and confirm the preview updates without cropping to only the header region |
| Mobile preview opens from a clear trigger into a tall/full-screen surface with whole-page framing | TPL-11 | Drawer sizing and PDF page framing require real browser/device rendering | Open the builder on a mobile-width viewport, trigger preview, and verify the full resume page is visible in the overlay without unusable cropping |
| Reset applies defaults immediately and Undo restores the prior styling combination | TPL-09, TPL-10, TPL-11 | Snackbar timing and action affordances are interaction-sensitive | Change template/color/font, trigger reset, confirm defaults apply immediately, then click Undo and confirm the exact prior styling returns |
| Unsaved styling warnings cover both SPA navigation and hard reload/close attempts | TPL-11 | `useBlocker` and `beforeunload` behavior cannot be fully simulated in automated tests | Make unsaved styling edits, attempt in-app navigation, then attempt page refresh/tab close and verify both warning paths appear |
| Custom hex input rejects or normalizes invalid transient values before save/export | TPL-09 | Input edge cases and clipboard typing flows are easiest to confirm manually | Enter lowercase, partial, and invalid hex values, blur/save, and confirm only normalized valid `#RRGGBB` values reach preview/save |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or existing coverage dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all missing references
- [x] No watch-mode flags
- [x] Feedback latency < 120s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
