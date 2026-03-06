---
phase: 50
slug: secure-sharing-ownership-closure
status: draft
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-06
---

# Phase 50 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | jest 29.x |
| **Config file** | `server/jest.config.js` |
| **Quick run command** | `npm test --prefix server -- resumes.service.spec.ts` |
| **Full suite command** | `npm run test:ci` |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test --prefix server -- resumes.service.spec.ts`
- **After every plan wave:** Run `npm run test:ci`
- **Before `$gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 50-01-01 | 01 | 1 | SHARE-01, SHARE-04 | unit | `npm test --prefix server -- resumes.service.spec.ts` | ✅ | ⬜ pending |
| 50-01-02 | 01 | 1 | SHARE-01, SHARE-04 | repo-validation | `npm run lint:ci && npm run test:ci` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Dashboard public/private toggle still feels unchanged for the owner | SHARE-01, SHARE-04 | Unit tests prove contract safety but not final interaction polish | Toggle a resume public, copy the returned link, then toggle it private again from the dashboard and confirm success messaging remains intact. |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
