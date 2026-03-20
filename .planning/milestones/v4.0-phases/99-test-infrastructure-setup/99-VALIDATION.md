---
phase: 99
slug: test-infrastructure-setup
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-16
---

# Phase 99 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Playwright 1.40+ |
| **Config file** | playwright.e2e.config.ts |
| **Quick run command** | `npm run test:e2e` |
| **Full suite command** | `npm run test:e2e:headed` |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm run test:e2e`
- **After every plan wave:** Run `npm run test:e2e:headed`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 99-01-01 | 01 | 1 | E2E-01 | config | `npm run test:e2e -- --list` | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `client/playwright.e2e.config.ts` — E2E test configuration with webServer
- [ ] `client/tests/e2e/fixtures/` — Auth and DB fixtures
- [ ] npm scripts: test:e2e, test:e2e:ui, test:e2e:headed
- [ ] TEST_DATABASE_URL in `.env.example`

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Playwright browser installation | E2E-02 | Requires interactive browser download | Run `npx playwright install chromium` once |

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