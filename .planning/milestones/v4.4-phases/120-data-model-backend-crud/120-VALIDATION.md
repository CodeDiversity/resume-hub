---
phase: 120
slug: data-model-backend-crud
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-21
---

# Phase 120 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest (server + client) |
| **Config file** | `server/jest.config.js`, `client/jest.config.ts` |
| **Quick run command** | `cd server && npm test -- --testPathPattern="cover-letter-templates" --passWithNoTests` |
| **Full suite command** | `npm run test:ci` (root) |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** `cd server && npm test -- --testPathPattern="cover-letter-templates" --passWithNoTests`
- **After every plan wave:** `npm run test:ci` at root
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 120-01-01 | 01 | 1 | CL-01, CL-06 | unit | `npx jest server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts -x` | No -- W0 gap | ⬜ pending |
| 120-01-02 | 01 | 1 | CL-02 | unit | `npx jest server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts -x` | No -- W0 gap | ⬜ pending |
| 120-01-03 | 01 | 1 | CL-03 | unit | `npx jest server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts -x` | No -- W0 gap | ⬜ pending |
| 120-01-04 | 01 | 1 | CL-04 | unit | `npx jest server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts -x` | No -- W0 gap | ⬜ pending |
| 120-01-05 | 01 | 1 | APP-01 | unit (schema) | `npx prisma validate` | No -- W0 gap | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `server/src/cover-letter-templates/__tests__/cover-letter-templates.service.spec.ts` — stubs for CL-01, CL-02, CL-03, CL-04
- [ ] `server/src/cover-letter-templates/__tests__/cover-letter-templates.controller.spec.ts` — covers HTTP layer
- [ ] `client/src/features/coverLetters/__tests__/coverLetterTemplatesApi.test.ts` — covers RTK Query API
- [ ] Framework install: None — Jest already configured for both server and client

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Prisma schema model correctness | CL-06, APP-01 | Visual schema review + Prisma generate | Run `npx prisma validate` and `npx prisma generate` |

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
