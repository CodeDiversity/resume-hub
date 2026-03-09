---
phase: 64
slug: quick-actions-polish
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-08
---

# Phase 64 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | jest 29.x |
| **Config file** | jest.config.js |
| **Quick run command** | `npm test -- --testPathPattern="applications" --passWithNoTests` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test -- --testPathPattern="applications" --passWithNoTests`
- **After every plan wave:** Run `npm test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 64-01-01 | 01 | 1 | APP-15 | e2e | `npm test -- --testPathPattern="applications"` | ✅ W0 | ⬜ pending |
| 64-01-02 | 01 | 1 | APP-16 | e2e | `npm test -- --testPathPattern="applications"` | ✅ W0 | ⬜ pending |
| 64-01-03 | 01 | 1 | APP-17 | visual | manual | ⬜ pending |
| 64-01-04 | 01 | 1 | APP-18 | visual | manual | ⬜ pending |
| 64-01-05 | 01 | 1 | APP-19 | e2e | `npm test -- --testPathPattern="applications"` | ✅ W0 | ⬜ pending |
| 64-01-06 | 01 | 1 | APP-20 | visual | manual | ⬜ pending |
| 64-01-07 | 01 | 1 | APP-21 | e2e | `npm test -- --testPathPattern="applications"` | ✅ W0 | ⬜ pending |
| 64-01-08 | 01 | 1 | APP-22 | visual | manual | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/applications/__tests__/` — test structure exists
- [ ] `npm test` runs without errors

*Existing infrastructure covers all phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Hover reveals quick action buttons | APP-17 | Visual interaction | Hover over card, verify buttons appear |
| Empty state shows CTA button | APP-18 | Visual + interaction | Clear data, verify empty state shows button |
| Kanban column distinct colors | APP-20 | Visual styling | Verify each column has unique background |
| Stage indicator on card | APP-22 | Visual styling | Verify card shows stage indicator |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
