---
phase: 135
slug: error-handling-hardening
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-24
---

# Phase 135 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest (client), Jest (server) |
| **Config file** | `client/vitest.config.ts`, `server/jest.config.js` |
| **Quick run command** | `npm run test -- --run client/src/features/coverLetters/__tests__/coverLetterAi.test.ts` |
| **Full suite command** | `npm run test -- --run` (client) + `npm run test` (server) |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run quick run command
- **After every plan wave:** Run full suite command
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 135-01-01 | 01 | 1 | APLT-14 | unit | `vitest run coverLetterAi.test.ts` | ✅ needs update | ⬜ pending |
| 135-01-02 | 01 | 1 | APLT-14 | unit | `vitest run coverLetterAi.test.ts` | ✅ needs update | ⬜ pending |
| 135-01-03 | 01 | 1 | APLT-14 | unit | `jest run cover-letter-ai.service.spec.ts` | ❌ needs new | ⬜ pending |
| 135-02-01 | 02 | 1 | APLT-15 | unit | `vitest run CoverLetterReviewBanner.test.tsx` | ❌ needs new | ⬜ pending |
| 135-02-02 | 02 | 1 | APLT-15 | integration | `vitest run CoverLetterStep.test.tsx` | ❌ needs new | ⬜ pending |
| 135-02-03 | 02 | 1 | APLT-15 | unit | `vitest run CoverLetterStep.test.tsx` | ❌ needs new | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/resumes/components/build-resume/steps/__tests__/CoverLetterStep.test.tsx` — tests for error alert with Retry (D-09), error clear on manual edit (D-08), Accept All gating with error (D-07), Retry button re-triggers generation (D-09)
- [ ] `client/src/features/coverLetters/components/__tests__/CoverLetterReviewBanner.test.tsx` — test for disabled Accept All when `hasError` prop is true (D-07)
- [ ] `client/src/features/coverLetters/__tests__/coverLetterAi.test.ts` — update existing tests to verify throws on error responses, not returns fallback (D-01, D-02, D-03)
- [ ] `server/src/cover-letter-ai/__tests__/cover-letter-ai.service.spec.ts` — test that catch blocks throw, not return fallback (D-01, D-02, D-03)

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Retry button visually renders next to Dismiss | APLT-15 / D-09 | Visual layout only | `vitest run CoverLetterStep.test.tsx` checks button presence |
| Error alert appears with correct severity="error" | APLT-14 | Covered by component test | `vitest run CoverLetterStep.test.tsx` |
| Accept All button is visually disabled when error present | APLT-15 / D-07 | Covered by unit test | `vitest run CoverLetterReviewBanner.test.tsx` |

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

---
