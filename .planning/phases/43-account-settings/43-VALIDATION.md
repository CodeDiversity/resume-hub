---
phase: 43
slug: account-settings
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-05
---

# Phase 43 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Client: vitest 4.x + RTL, Server: jest 30.x + ts-jest |
| **Config file** | `client/vitest.config.ts`, `server/jest.config.js` |
| **Quick run command** | `cd client && npm run test:run -- src/pages/__tests__/SettingsPage.test.tsx src/services/__tests__/settings.test.ts` |
| **Full suite command** | `cd client && npm run test:run && cd ../server && npm test -- --runInBand` |
| **Estimated runtime** | ~120 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd client && npm run test:run -- src/pages/__tests__/SettingsPage.test.tsx src/services/__tests__/settings.test.ts`
- **After every plan wave:** Run `cd client && npm run test:run && cd ../server && npm test -- --runInBand`
- **Before `$gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 120 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 43-01-01 | 01 | 1 | SETTINGS-01 | unit/integration | `cd server && npm test -- users/__tests__/users.service.spec.ts users/__tests__/users.controller.spec.ts` | ✅ | ⬜ pending |
| 43-01-02 | 01 | 1 | SETTINGS-01 | component/service | `cd client && npm run test:run -- src/pages/__tests__/SettingsPage.test.tsx src/services/__tests__/settings.test.ts` | ❌ W0 | ⬜ pending |
| 43-02-01 | 02 | 2 | SETTINGS-02 | unit/integration | `cd server && npm test -- users/__tests__/users.service.spec.ts users/__tests__/users.controller.spec.ts` | ✅ | ⬜ pending |
| 43-02-02 | 02 | 2 | SETTINGS-02 | component/state | `cd client && npm run test:run -- src/pages/__tests__/SettingsPage.test.tsx src/features/auth/authSlice.test.ts` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/src/pages/__tests__/SettingsPage.test.tsx` — settings card flows (email + password) and dirty guard interactions
- [ ] `client/src/services/__tests__/settings.test.ts` — settings API contract/error mapping
- [ ] Extend `server/src/users/__tests__/users.service.spec.ts` — current-password checks, conflict handling, policy failures
- [ ] Extend `server/src/users/__tests__/users.controller.spec.ts` — DTO validation + route delegation

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Post-password-change redirect messaging clarity | SETTINGS-02 | Final UX copy/timing judgment | Change password successfully, confirm forced logout and login-page success messaging feels clear. |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 120s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
