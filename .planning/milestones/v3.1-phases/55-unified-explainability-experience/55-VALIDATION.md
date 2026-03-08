---
phase: 55
slug: unified-explainability-experience
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-03-06
---

# Phase 55 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.0.18 |
| **Config file** | client/vitest.config.ts |
| **Quick run command** | `npm run test:run -- --filter="JobAnalysis"` |
| **Full suite command** | `npm run test:run` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm run test:run -- --filter="JobAnalysis"`
- **After every plan wave:** Run `npm run test:run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 55-01-01 | 01 | 1 | ANLY-03 | unit | `npm run test:run -- --filter="MatchGauge"` | ❌ W0 | ⬜ pending |
| 55-01-02 | 01 | 1 | EVID-01 | unit | `npm run test:run -- --filter="JobAnalysisView"` | ✅ | ⬜ pending |
| 55-01-03 | 01 | 1 | EVID-02 | unit | `npm run test:run -- --filter="MatchComparison"` | ❌ W0 | ⬜ pending |
| 55-01-04 | 01 | 1 | ACTN-01 | unit | `npm run test:run -- --filter="JobAnalysisView"` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/jobs/components/__tests__/MatchGauge.test.tsx` — tests for score label display (ANLY-03)
- [ ] `client/src/features/jobs/components/__tests__/MatchComparison.test.tsx` — tests for tooltip behavior (EVID-02)
- [ ] Update existing `JobAnalysisView.test.tsx` for new stacked layout (EVID-01, ACTN-01)

*Existing infrastructure covers partial phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Tooltip responsiveness | EVID-02 | Performance testing | Hover on keywords, verify no lag |
| Visual layout verification | EVID-01 | Visual spacing/alignment | Manual UI inspection |
| Score label color matching | ANLY-03 | Color contrast testing | Manual visual check |

*All phase core behaviors have automated verification.*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
