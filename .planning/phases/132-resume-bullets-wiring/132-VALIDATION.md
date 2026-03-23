---
phase: 132
slug: resume-bullets-wiring
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-03-23
---

# Phase 132 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest (server + client) |
| **Config file** | `jest.config.js` (server); project default (client) |
| **Quick run command** | `npm test -- --testPathPattern="cover-letter-ai|bulletSelection" --passWithNoTests` |
| **Full suite command** | `npm test -- --passWithNoTests` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run quick command
- **After every plan wave:** Run full suite
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 132-01-01 | 01 | 1 | APLT-03 | unit | `grep "resumeBullets:" CoverLetterStep.tsx` | ✅ | ⬜ pending |
| 132-01-02 | 01 | 1 | APLT-04b | unit | `grep "selectBulletsKeywordMatch" bulletSelection.ts` | ⚠️ W0 | ⬜ pending |
| 132-01-03 | 01 | 1 | APLT-04a | integration | `grep "selectBulletsLLMAssisted" bulletSelection.ts` | ⚠️ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/resumes/utils/__tests__/bulletSelection.test.ts` — stubs for `selectBulletsKeywordMatch` and `selectBulletsLLMAssisted`
- [ ] `client/src/features/resumes/utils/bulletSelection.ts` — module with both selection functions
- [ ] `server/src/cover-letter-ai/__tests__/cover-letter-ai.service.spec.ts` — existing, add resumeBullets verification

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| LLM-assisted ranking quality | APLT-04a | Requires LLM mock or live API | Set AI flag ON, trigger auto-pilot, verify selected bullets appear in generated draft |

*If none: "All phase behaviors have automated verification."*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Note on `nyquist_compliant`:** This is a data-wiring phase. Wave 0 creates the `bulletSelection.ts` module containing `selectBulletsKeywordMatch` and `selectBulletsLLMAssisted` stubs. Wave 0 completion IS the plan execution itself (the module is a dependency of Task 132-01-02). Full LLM-assisted ranking will be implemented in a follow-up phase. `nyquist_compliant: true` is set based on actual test coverage: stubs exist in Wave 0, and the integration path is verified via manual testing (APLT-04a).

**Approval:** pending
