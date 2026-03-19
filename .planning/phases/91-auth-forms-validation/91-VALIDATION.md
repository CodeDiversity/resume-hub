---
phase: 91
slug: auth-forms-validation
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-19
---

# Phase 91 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest 29.x (server, shared), Vitest 4.x (client) |
| **Config file** | server/jest.config.js, shared/jest.config.js, client/vitest.config.ts |
| **Quick run command** | `npm run test -- --passWithNoTests` (server), `npm run test` (client) |
| **Full suite command** | `npm run test:ci` (root) |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd server && npm test -- --passWithNoTests` (affected packages)
- **After every plan wave:** Run `npm run test:ci` (full suite)
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 91-01-01 | 01 | 1 | AUTHV-01 | unit | `npm test` shared | ✅ | ⬜ pending |
| 91-01-02 | 01 | 1 | AUTHV-02 | unit | `npm test` shared | ✅ | ⬜ pending |
| 91-01-03 | 01 | 1 | AUTHV-03 | unit | `npm test` shared | ✅ | ⬜ pending |
| 91-01-04 | 01 | 1 | AUTHV-04 | unit | `npm test` shared | ✅ | ⬜ pending |
| 91-01-05 | 01 | 1 | AUTHV-05 | unit | `npm test` shared | ✅ | ⬜ pending |
| 91-01-06 | 01 | 1 | AUTHV-06 | unit | `npm test` shared | ✅ | ⬜ pending |
| 91-01-07 | 01 | 1 | AUTHV-07 | unit | `npm test` shared | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] Create unit tests in `shared/src/__tests__/forms/auth.schema.test.ts` for AUTHV-01 through AUTHV-07
- [ ] Test LoginSchema validates required email and password (AUTHV-01)
- [ ] Test LoginSchema validates email format (AUTHV-02)
- [ ] Test RegisterSchema validates required fields (AUTHV-04)
- [ ] Test RegisterSchema validates email format (AUTHV-05)
- [ ] Test RegisterSchema validates password strength min 6 chars (AUTHV-06)
- [ ] Test RegisterSchema validates password confirmation match (AUTHV-06)

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Login form displays inline errors via MUI helperText | AUTHV-03 | Requires UI interaction testing | Open LoginForm, submit empty form, verify "Email is required" and "Password is required" display in helperText |
| Register form displays inline errors via MUI helperText | AUTHV-07 | Requires UI interaction testing | Open RegisterForm, submit empty form, verify all validation errors display in helperText |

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
