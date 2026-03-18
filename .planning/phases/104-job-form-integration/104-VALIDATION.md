---
phase: 104
slug: job-form-integration
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-18
---

# Phase 104 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest |
| **Config file** | client/vitest.config.ts |
| **Quick run command** | `npm run test:run` |
| **Full suite command** | `npm run test` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm run test:run -- JobsPage.test.tsx`
- **After every plan wave:** Run `npm run test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 104-01-01 | 01 | 1 | INT-01 | unit | `npm run test:run -- JobCard.test.tsx` | ❌ W0 | ⬜ pending |
| 104-01-02 | 01 | 1 | INT-01 | integration | `npm run test:run -- JobsPage.test.tsx` | ❌ W0 | ⬜ pending |
| 104-02-01 | 02 | 1 | INT-02 | unit | `npm run test:run -- JobCard.test.tsx` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/features/jobs/components/__tests__/JobsPage.import-integration.test.tsx` — covers INT-01
- [ ] `client/src/features/jobs/components/__tests__/JobCard.keywords.test.tsx` — covers INT-02

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| JobForm pre-fill visual | INT-01 | UI dialog flow | Verify manually that imported job data appears in form |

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
