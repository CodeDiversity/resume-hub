---
phase: 94
slug: bullet-profile-forms-validation
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-19
---

# Phase 94 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest 29.x (server, shared), Vitest 4.x (client) |
| **Config file** | server/jest.config.js, shared/jest.config.js, client/vitest.config.ts |
| **Quick run command** | `npm run test -- --passWithNoTests` (server), `npm run test` (client) |
| **Full suite command** | `npm run test:ci` (root) |
| **Estimated runtime** | ~60 seconds |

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
| 94-01-01 | 01 | 1 | BLTV-01 | unit | `npm test` shared | ✅ | ⬜ pending |
| 94-01-02 | 01 | 1 | BLTV-02 | unit | `npm test` shared | ✅ | ⬜ pending |
| 94-01-03 | 01 | 1 | BLTV-03 | unit | `npm test` shared | ✅ | ⬜ pending |
| 94-01-04 | 01 | 1 | PROFV-01 | unit | `npm test` shared | ✅ | ⬜ pending |
| 94-01-05 | 01 | 1 | PROFV-02 | unit | `npm test` shared | ✅ | ⬜ pending |
| 94-01-06 | 01 | 1 | PROFV-03 | unit | `npm test` shared | ✅ | ⬜ pending |
| 94-01-07 | 01 | 1 | PROFV-04 | unit | `npm test` shared | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] Create unit tests in `shared/src/__tests__/forms/bullet.schema.test.ts` for BLTV-01 through BLTV-03
- [ ] Test BulletSchema validates text required (min 1) (BLTV-01)
- [ ] Test BulletSchema validates text max 500 chars (BLTV-02)
- [ ] Test BulletSchema validates strength 1-5 (BLTV-03)
- [ ] Create unit tests in `shared/src/__tests__/forms/profile.schema.test.ts` for PROFV-01 through PROFV-04
- [ ] Test ProfileSchema validates fullName required (PROFV-01)
- [ ] Test ProfileSchema validates email format (PROFV-02)
- [ ] Test ProfileSchema validates linkedInUrl URL format (PROFV-03)
- [ ] Test ProfileSchema validates portfolioUrl URL format (PROFV-04)

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| BulletForm displays inline errors via MUI helperText | BLTV-01 to BLTV-03 | Requires UI interaction testing | Open BulletForm, submit invalid data, verify helperText displays validation errors |
| ProfilePage displays inline errors via MUI helperText | PROFV-01 to PROFV-04 | Requires UI interaction testing | Open ProfilePage, submit invalid data, verify helperText displays validation errors |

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
