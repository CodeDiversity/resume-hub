---
phase: 84
slug: ui-conditional-rendering
status: complete
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-14
---

# Phase 84 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest + @testing-library/react |
| Config file | client/vitest.config.ts |
| Quick run command | `npm test -- --run` |
| Full suite command | `npm test -- --run --coverage` |
| Estimated runtime | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test -- --run`
- **After every plan wave:** Run `npm test -- --run --coverage`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 84-01-01 | 01 | 1 | "AI routes are inaccessible when VITE_AI_ENABLED=false" | unit | `npm test -- --run src/features/feature-flags/AiRouteGuard.test.tsx` | ✅ | ✅ green |
| 84-01-02 | 01 | 1 | "Users are silently redirected to a parent route when attempting to access a blocked AI route" | unit | `npm test -- --run src/features/feature-flags/AiRouteGuard.test.tsx` | ✅ | ✅ green |
| 84-02-01 | 02 | 2 | "AI-specific buttons (e.g., 'View Analysis') are hidden in Job Detail page when AI is disabled" | unit | `npm test -- --run src/pages/__tests__/JobDetailPage.test.tsx` | ✅ | ✅ green |
| 84-02-02 | 02 | 2 | "AI rewrite triggers and 'Draft'/'Saved globally' markers are hidden in the resume builder when AI is disabled" | unit | `npm test -- --run src/features/resumes/components/__tests__/WorkHistorySelector.test.tsx` | ✅ | ✅ green |
| 84-02-03 | 02 | 2 | "AI Rewrite Dialog does not mount when AI is disabled" | unit | `npm test -- --run src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.test.tsx` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| None | - | - | - |

*All phase behaviors have automated verification.*

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-03-14
