---
phase: 81
slug: propagation-and-cross-surface-consistency
status: validated
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-14
validated: 2026-03-14
---

# Phase 81 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest |
| **Config file** | client/vitest.config.ts |
| **Quick run command** | `npm run test -- --run --reporter=verbose` (from client/) |
| **Full suite command** | `npm run test -- --run --coverage --reporter=verbose` (from client/) |
| **Estimated runtime** | ~60-120 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm run test -- --run` from client/
- **After every plan wave:** Run `npm run test -- --run --coverage`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 120 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 81-01-01 | 01 | 1 | AI-09 | unit | `npm run test -- --run` | ✅ exists | ✅ green |
| 81-01-02 | 01 | 1 | AI-12 | unit | `npm run test -- --run` | ✅ exists | ✅ green |
| 81-02-01 | 02 | 2 | AI-09 | integration | `npm run test -- --run` | ✅ exists | ✅ green |
| 81-02-02 | 02 | 2 | AI-12 | integration | `npm run test -- --run` | ✅ exists | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `client/src/features/resumes/utils/__tests__/resumeRenderModel.propagation.test.ts` — tests for stale override detection
- [x] `client/src/features/resumes/hooks/__tests__/useResumeBuilder.test.ts` — tests for reload/override behavior
- [x] `client/src/features/resumes/components/__tests__/` — component tests for preview/PDF surfaces

*Wave 0 creates test infrastructure for cross-surface consistency validation.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Public resume freshness on page load | AI-09 | Requires browser navigation | Open public resume link in incognito, verify canonical text displays |
| PDF export content matches preview | AI-12 | PDF rendering differs from DOM | Export PDF, verify bullet text matches preview |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 120s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending

---

## Validation Audit 2026-03-14

| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |

**Result:** All requirements verified. Phase is Nyquist-compliant.
