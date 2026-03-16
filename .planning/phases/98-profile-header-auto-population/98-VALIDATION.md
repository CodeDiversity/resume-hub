---
phase: 98
slug: profile-header-auto-population
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-16
---

# Phase 98 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest |
| **Config file** | client/vitest.config.ts |
| **Quick run command** | `cd client && npm run test -- --run src/resume-builder/` |
| **Full suite command** | `cd client && npm run test -- --run` |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd client && npm run test -- --run src/resume-builder/`
- **After every plan wave:** Run `cd client && npm run test -- --run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 98-01-01 | 01 | 1 | HEADAP-01 | unit | `cd client && npm run test -- --run src/resume-builder/` | ⬜ pending |
| 98-01-02 | 01 | 1 | HEADAP-02 | unit | `cd client && npm run test -- --run src/resume-builder/` | ⬜ pending |
| 98-01-03 | 01 | 1 | HEADAP-03 | unit | `cd client && npm run test -- --run src/resume-builder/` | ⬜ pending |
| 98-01-04 | 01 | 1 | HEADAP-04 | unit | `cd client && npm run test -- --run src/resume-builder/` | ⬜ pending |
| 98-01-05 | 01 | 1 | HEADAP-05 | unit | `cd client && npm run test -- --run src/resume-builder/` | ⬜ pending |
| 98-01-06 | 01 | 1 | HEADAP-06 | unit | `cd client && npm run test -- --run src/resume-builder/` | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/resume-builder/components/__mocks__/profile.ts` — mock for getProfile service
- [ ] `client/src/resume-builder/components/__mocks__/workflow.ts` — mock for BuildResumeWorkflow
- Existing vitest infrastructure covers all phase requirements

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Visual loading state in ContactHeaderStep | HEADAP-06 | Visual UI check | Create new resume, verify skeleton loader appears |

*If none: "All phase behaviors have automated verification."*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
