---
phase: 102
slug: core-job-import
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-17
---

# Phase 102 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest |
| **Config file** | client/vitest.config.ts |
| **Quick run command** | `npm run test:run -- --run` (or specific test file) |
| **Full suite command** | `npm run test:run` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run relevant test file
- **After every plan wave:** Run full test suite
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 102-01-01 | 01 | 1 | JIMP-01 | unit | vitest run | ⬜ pending |
| 102-01-02 | 01 | 1 | JIMP-02 | unit | vitest run | ⬜ pending |
| 102-01-03 | 01 | 1 | QUAL-01 | unit | vitest run | ⬜ pending |
| 102-02-01 | 02 | 1 | JIMP-04 | unit/e2e | vitest run / playwright | ⬜ pending |
| 102-02-02 | 02 | 1 | JIMP-05 | unit/e2e | vitest run / playwright | ⬜ pending |
| 102-02-03 | 02 | 1 | QUAL-03 | unit | vitest run | ⬜ pending |
| 102-03-01 | 03 | 2 | JIMP-06 | unit | vitest run | ⬜ pending |
| 102-03-02 | 03 | 2 | JIMP-03 | unit | vitest run | ⬜ pending |
| 102-04-01 | 04 | 2 | JIMP-09 | e2e | playwright | ⬜ pending |
| 102-04-02 | 04 | 2 | JIMP-08 | e2e | playwright | ⬜ pending |
| 102-04-03 | 04 | 2 | QUAL-02 | unit | vitest run | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] Create test file for job import extraction logic
- [ ] Create test file for confidence scoring
- [ ] Create fixtures for sample job descriptions
- [ ] Ensure vitest is functional in client/

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| User pastes job description in textarea | JIMP-01 | E2E test in playwright | Run `npm run test` |
| User sees confidence badges | JIMP-04 | Visual verification | Manual check or playwright visual |
| User edits extracted fields before saving | JIMP-05 | Interactive flow | Manual test or playwright |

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