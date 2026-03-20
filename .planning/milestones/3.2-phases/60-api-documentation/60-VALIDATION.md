---
phase: 60
slug: api-documentation
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-07
---

# Phase 60 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest (client), Jest (server) |
| **Config file** | client/vitest.config.ts, server/jest.config.js |
| **Quick run command** | `npm run test -- client/src/features/jobs` or `npm run test -- server/src/jobs` |
| **Full suite command** | `npm run test -- client/src && npm run test -- server/src` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Review documentation for accuracy
- **After every plan wave:** Run full test suite
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** N/A (documentation task)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 60-01-01 | 01 | 1 | DOCS-06 | Manual review | N/A | N/A | ⬜ pending |
| 60-02-01 | 02 | 1 | DOCS-07 | Manual review | N/A | N/A | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| REST endpoints documented | DOCS-06 | Documentation task | Review .md files for completeness against source code |
| Integration flows documented | DOCS-07 | Documentation task | Review .md files for accuracy against implementation |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency appropriate for documentation task
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
