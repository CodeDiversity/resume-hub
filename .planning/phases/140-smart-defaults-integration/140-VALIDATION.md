---
phase: 140
slug: smart-defaults-integration
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-26
---

# Phase 140 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Client Framework** | Vitest 4.x (`cd client && npm run test:run`) |
| **Server Framework** | Jest (`cd server && npm test`) |
| **Client Config** | `client/vitest.config.ts` |
| **Server Config** | `server/jest.config.js` |
| **Quick run command** | `cd client && npm run test:run -- --reporter=dot` |
| **Full suite command** | `cd client && npm run test:run && cd ../server && npm test -- --ci --runInBand` |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd client && npm run test:run -- --reporter=dot`
- **After every plan wave:** Run full suite (client + server)
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 140-01-01 | 01 | 1 | QS-06 | unit | `cd client && npx vitest run src/features/resumes/components/build-resume/QuickSetupShell.test.tsx` | ✅ | ⬜ pending |
| 140-01-02 | 01 | 1 | QS-06 | integration | `cd server && npx jest src/smart-defaults/smart-defaults.controller.spec.ts` | ❌ W0 | ⬜ pending |
| 140-02-01 | 02 | 2 | DEF-01/02 | unit | `cd client && npx vitest run src/features/resumes/components/build-resume/SectionCards/SkillsCard.test.tsx` | ✅ | ⬜ pending |
| 140-02-02 | 02 | 2 | DEF-03/04 | unit | `cd client && npx vitest run src/features/resumes/components/build-resume/SectionCards/ProjectsCard.test.tsx` | ✅ | ⬜ pending |
| 140-02-03 | 02 | 2 | DEF-05 | unit | `cd client && npx vitest run src/features/resumes/components/build-resume/SectionCards/WorkHistoryCard.test.tsx` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `server/src/smart-defaults/smart-defaults.controller.spec.ts` — HTTP controller tests for GET/POST /smart-defaults/selections
- [ ] `client/src/features/resumes/components/build-resume/QuickSetupShell.test.tsx` — mount + job-change integration tests
- [ ] Existing Vitest infrastructure covers all client requirements

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Visual labeling of auto-selected chips | DEF-02 | Visual diff requires human eye | 1. Select "Python backend" job 2. Verify chips show "Auto-selected" badge 3. Verify lighter background color |
| Debounce timing (300ms) | D-01 | Timing-sensitive, flaky in CI | Manual: rapid job switching should not trigger flicker |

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
