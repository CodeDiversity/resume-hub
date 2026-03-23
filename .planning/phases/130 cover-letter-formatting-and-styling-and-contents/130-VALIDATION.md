---
phase: 130
slug: cover-letter-formatting-and-styling-and-contents
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-03-23
---

# Phase 130 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (client) / jest (server) |
| **Config file** | client/vitest.config.ts |
| **Quick run command** | `cd client && npx vitest run --run` |
| **Full suite command** | `cd client && npx vitest run --run && cd ../server && npx jest` |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd client && npx vitest run --run`
- **After every plan wave:** Run `cd client && npx vitest run --run && cd ../server && npx jest`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 130-P01-01 | 01 | 1 | Backend fallback cleaned | unit | `npm test -- --run server/src/cover-letter-ai/` | ✅ | ⬜ pending |
| 130-P01-02 | 01 | 1 | Draft type has fontFamily | unit | `npx tsc --noEmit client/src/features/resumes/components/build-resume/types.ts` | ✅ | ⬜ pending |
| 130-P01-03 | 01 | 1 | CoverLetterPDF uses contactParts | unit | `npm test -- --run client/src/features/coverLetters/components/cover-letter-pdf/` | ✅ | ⬜ pending |
| 130-P01-04 | 01 | 1 | PDF callers use contactParts | unit | `npm test -- --run client/src/features/resumes/components/build-resume/` | ✅ | ⬜ pending |
| 130-P02-01 | 02 | 2 | Font selector in UI | unit | `npm test -- --run client/src/features/resumes/components/build-resume/steps/__tests__/CoverLetterStep.test.tsx` | ✅ | ⬜ pending |
| 130-P02-02 | 02 | 2 | Preview accepts fontFamily | unit | `npm test -- --run client/src/features/coverLetters/components/CoverLetterPreviewContent` | ✅ | ⬜ pending |
| 130-P02-03 | 02 | 2 | Preview wired to fontFamily | unit | `npm test -- --run client/src/features/resumes/components/build-resume/steps/__tests__/CoverLetterStep.test.tsx` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] No new test files needed — existing vitest infrastructure covers phase requirements
- Existing tests should remain green after changes

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| PDF output matches preview | Preview fidelity | PDF generation is end-to-end | Export PDF, visually compare to preview |

*If none: "All phase behaviors have automated verification."*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
