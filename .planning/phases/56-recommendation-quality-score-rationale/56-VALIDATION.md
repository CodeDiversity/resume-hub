---
phase: 56
slug: recommendation-quality-score-rationale
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-07
---

# Phase 56 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest (server), Vitest (client) |
| **Config file** | Root `package.json` scripts |
| **Quick run command** | `npm run test:ci` |
| **Full suite command** | `npm run test:ci` |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm run test:ci`
- **After every plan wave:** Run `npm run test:ci`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** ~60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 56-01-01 | 01 | 1 | QUAL-01 | unit | `npm run test:ci` | W0 | ⬜ pending |
| 56-01-02 | 01 | 1 | QUAL-01 | unit | `npm run test:ci` | W0 | ⬜ pending |
| 56-01-03 | 01 | 1 | EVID-03 | unit | `npm run test:ci` | W0 | ⬜ pending |
| 56-02-01 | 02 | 2 | QUAL-02 | unit + visual | `npm run test:ci` | W0 | ⬜ pending |
| 56-02-02 | 02 | 2 | EVID-03 | unit | `npm run test:ci` | W0 | ⬜ pending |
| 56-03-01 | 03 | 3 | QUAL-01 | integration | `npm run test:ci` | W0 | ⬜ pending |
| 56-03-02 | 03 | 3 | QUAL-02 | unit | `npm run test:ci` | W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `server/src/analysis/__tests__/recommendation-priority.spec.ts` — unit tests for priority scoring algorithm
- [ ] `client/src/features/jobs/components/__tests__/ScoreFactorBreakdown.test.tsx` — renders factor bars correctly
- [ ] `client/src/features/jobs/components/__tests__/EnhancedSuggestionItem.test.tsx` — shows rationale and priority badge
- [ ] `client/src/features/jobs/components/__tests__/MatchComparison-gap-types.test.tsx` — phrase gaps have distinct visual treatment
- [ ] `client/src/features/jobs/utils/__tests__/priority-computation.test.ts` — **N/A** — no client-side priority computation utility created; priority logic is server-side only in `JobAnalysisOrchestratorService`

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Visual distinction of phrase gaps | QUAL-02 | Subjective UI judgment | Verify phrase_gap chips have dashed border and "+" badge in browser |
| Score factor tooltip clarity | EVID-03 | UX quality assessment | Click MatchGauge, verify factor breakdown is readable and actionable |
| Rationale quality | QUAL-01 | Copy quality assessment | Review suggestion cards, verify rationales are concise and specific |

*Manual verifications require visual inspection but should be supplemented with automated snapshot tests where feasible.*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
