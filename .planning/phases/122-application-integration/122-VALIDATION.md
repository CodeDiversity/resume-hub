---
phase: 122
slug: application-integration
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-22
---

# Phase 122 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest (existing project test infrastructure) |
| **Config file** | jest.config.* (existing) |
| **Quick run command** | `npm test -- --testPathPattern="applications" --passWithNoTests` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test -- --testPathPattern="applications" --passWithNoTests`
- **After every plan wave:** Run `npm test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 122-01-01 | 01 | 1 | APP-02 | unit | `npm test -- --testPathPattern="ApplicationForm" -x` | ✅ W0 | ⬜ pending |
| 122-01-02 | 01 | 1 | APP-02 | unit | `npm test -- --testPathPattern="ApplicationForm" -x` | ✅ W0 | ⬜ pending |
| 122-01-03 | 01 | 1 | APP-02 | unit | `npm test -- --testPathPattern="applications.service" -x` | ✅ W0 | ⬜ pending |
| 122-02-01 | 02 | 2 | APP-03 | unit | `npm test -- --testPathPattern="ApplicationList" -x` | ✅ W0 | ⬜ pending |
| 122-02-02 | 02 | 2 | APP-03 | unit | `npm test -- --testPathPattern="ApplicationList" -x` | ✅ W0 | ⬜ pending |
| 122-03-01 | 03 | 3 | APP-04 | unit | `npm test -- --testPathPattern="applications.service" -x` | ✅ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] Existing infrastructure covers all phase requirements
- [ ] No new test files or framework installation required

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| UI dropdown renders correct options | APP-02 | Requires visual rendering | Verify in browser: open ApplicationForm, check dropdown |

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
