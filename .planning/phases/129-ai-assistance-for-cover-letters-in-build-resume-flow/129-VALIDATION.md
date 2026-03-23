---
phase: 129
slug: ai-assistance-for-cover-letters-in-build-resume-flow
status: draft
nyquist_compliant: false
wave_0_complete: true
created: 2026-03-22
---

# Phase 129 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest |
| **Config file** | `vitest.config.ts` (existing) |
| **Targeted test command** | `pnpm vitest run {path} --reporter=verbose` |
| **Full suite command** | `pnpm test -- --run --coverage` |
| **Estimated runtime** | Targeted: ~5-15s per task, Full suite: ~120s |

---

## Sampling Rate

- **After every task commit:** Run targeted test for the task's scope
- **After every plan wave:** Run targeted tests for the wave
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds (targeted tests)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 129-01-01 | 01 | 1 | CL-08 | unit | `pnpm vitest run server/src/cover-letter-ai/__tests__/cover-letter-ai.dto.spec.ts --reporter=verbose` | ✅ | ⬜ pending |
| 129-01-02 | 01 | 1 | CL-08 | unit | `pnpm vitest run server/src/ai/__tests__/coverLetterAi.service.test.ts --reporter=verbose` | ✅ | ⬜ pending |
| 129-01-03 | 01 | 1 | CL-08 | unit | `pnpm vitest run server/src/cover-letter-ai --reporter=verbose` | ✅ | ⬜ pending |
| 129-01-04 | 01 | 1 | CL-08 | unit | `pnpm vitest run server/src/cover-letter-ai --reporter=verbose` | ✅ | ⬜ pending |
| 129-02-01 | 02 | 2 | CL-08 | unit | `pnpm vitest run client/src/features/coverLetters/__tests__/coverLetterAi.test.ts --reporter=verbose` | ✅ | ⬜ pending |
| 129-02-02 | 02 | 2 | CL-08 | unit | `pnpm vitest run client/src/features/coverLetters/components/__tests__/AiCoverLetterAssistDialog.test.tsx --reporter=verbose` | ✅ | ⬜ pending |
| 129-02-03 | 02 | 2 | CL-08 | unit | `pnpm vitest run client/src/features/resumes/components/build-resume/steps/__tests__/CoverLetterStep.test.tsx --reporter=verbose` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `{client,server}/src/**/__tests__/` — stubs for CoverLetterAiController + CoverLetterAiService
- [x] `client/src/features/coverLetters/components/__tests__/AiCoverLetterAssistDialog.test.tsx` — dialog component stubs
- [x] `server/src/ai/__tests__/coverLetterAi.service.test.ts` — service unit stubs
- [x] `server/src/cover-letter-ai/__tests__/cover-letter-ai.dto.spec.ts` — DTO validation stubs

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| "Help me start" button hidden when AI feature flag off | D-03, D-17 | UI visibility toggle | Toggle `VITE_AI_ENABLED`, verify button appears/hides |
| Draft content fills blocks directly in TemplateContentEditor | D-11, D-12 | DOM interaction with block editor | Run "Write a draft", verify blocks populate |

*If none: "All phase behaviors have automated verification."*

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 30s (targeted tests)
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** {pending / approved YYYY-MM-DD}
