---
phase: 100
slug: authentication-tests
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-03-17
---

# Phase 100 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Playwright (via phase 99) |
| **Config file** | `client/playwright.e2e.config.ts` |
| **Quick run command** | `npm run test:e2e -- --grep="auth" --reporter=list` |
| **Full suite command** | `npm run test:e2e` |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm run test:e2e -- --grep="auth" --reporter=list`
- **After every plan wave:** Run `npm run test:e2e`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 100-01-01 | 01 | 1 | AUTH-01 | e2e | `npm run test:e2e -- --grep="register"` | ⬜ pending |
| 100-01-02 | 01 | 1 | AUTH-02 | e2e | `npm run test:e2e -- --grep="registration confirmation"` | ⬜ pending |
| 100-01-03 | 01 | 1 | AUTH-03 | e2e | `npm run test:e2e -- --grep="login valid"` | ⬜ pending |
| 100-01-04 | 01 | 1 | AUTH-04 | e2e | `npm run test:e2e -- --grep="login error"` | ⬜ pending |
| 100-01-05 | 01 | 1 | AUTH-05 | e2e | `npm run test:e2e -- --grep="logout"` | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/tests/e2e/auth.spec.ts` — Auth E2E test spec covering all 5 AUTH requirements
- [ ] Uses existing fixtures: `auth.fixture.ts`, `database.fixture.ts` from phase 99

*Existing infrastructure: Playwright config from phase 99*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| None | All covered | All auth behaviors have automated E2E verification | N/A |

*All phase behaviors have automated verification.*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
