---
phase: 53
slug: canonical-analysis-contract-orchestration
status: complete
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-07
---

# Phase 53 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest (server), Vitest (client) |
| **Config file** | `server/jest.config.js`, `client/vitest.config.ts` |
| **Quick run command** | `npm test --prefix server -- --testPathPatterns "job-analysis-orchestrator\|parser-engine-analyze"` |
| **Full suite command** | `npm run test:ci` |
| **Estimated runtime** | ~45s |

---

## Sampling Rate

- **After every task commit:** Run `npm test --prefix server`
- **After every plan wave:** Run `npm run test:ci`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 53-01-01 | 01 | 1 | ANLY-02, RELY-02 | integration | `npm test --prefix server -- --testPathPatterns "job-analysis.contract"` | ✅ | ✅ green |
| 53-01-02 | 01 | 1 | ANLY-02, RELY-02 | integration | `npm test --prefix server -- --testPathPatterns "jobs.service"` | ✅ | ✅ green |
| 53-02-01 | 02 | 1 | ANLY-02, RELY-02 | unit | `npm test --prefix server -- --testPathPatterns "job-analysis-orchestrator"` | ✅ | ✅ green |
| 53-02-02 | 02 | 1 | ANLY-02, RELY-02 | unit | `npm test --prefix server -- --testPathPatterns "job-analysis-orchestrator\|parser.service"` | ✅ | ✅ green |
| 53-03-01 | 03 | 1 | ANLY-02, RELY-02 | integration | `npm test --prefix server -- --testPathPatterns "job-analysis.contract\|jobs.controller"` | ✅ | ✅ green |
| 53-03-02 | 03 | 1 | ANLY-02, RELY-02 | integration | `npm test --prefix server -- --testPathPatterns "parser.controller"` | ✅ | ✅ green |
| 53-03-03 | 03 | 1 | ANLY-02, RELY-02 | unit | `npm test --prefix server -- --testPathPatterns "parser-engine-analyze"` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

*None — all phase behaviors have automated verification.*

---

## Validation Sign-Off

- [x] All tasks have automated verify
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all requirements
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-03-07

---

## Validation Audit 2026-03-07

| Metric | Count |
|--------|-------|
| Requirements | 2 (ANLY-02, RELY-02) |
| Gaps found | 2 (orchestrator unit tests, parser-engine unit tests) |
| Resolved | 2 |
| Escalated | 0 |
