---
phase: 78
slug: ai-powered-resume-writing-assistant
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-03-13
---

# Phase 78 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest (client) + Jest (server) |
| **Config file** | `client/vitest.config.ts`, `server/package.json` (`jest`) |
| **Quick run command** | `npm run test:run --prefix client -- src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.ai-assist.test.tsx src/features/resumes/utils/__tests__/resumeRenderModel.ai-overrides.test.ts --run && npm test --prefix server -- --runInBand ai` |
| **Full suite command** | `npm run lint:ci && npm run test:ci` |
| **Estimated runtime** | ~90 seconds |

---

## Sampling Rate

- **After every task commit:** Run the task-specific command from the map below, or the quick run command if multiple touched areas changed.
- **After every plan wave:** Run `npm run lint:ci && npm run test:ci`
- **Before `$gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 90 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 78-01-01 | 01 | 1 | AI-01 | unit | `npm test --prefix server -- --runInBand ollama.provider` | ❌ W0 | ⬜ pending |
| 78-01-02 | 01 | 1 | AI-01 | unit | `npm test --prefix server -- --runInBand ai.service` | ❌ W0 | ⬜ pending |
| 78-01-03 | 01 | 1 | AI-06 | contract | `npm test --prefix server -- --runInBand ai.schema` | ❌ W0 | ⬜ pending |
| 78-02-01 | 02 | 2 | AI-02 | integration | `npm test --prefix server -- --runInBand ai.controller` | ❌ W0 | ⬜ pending |
| 78-02-02 | 02 | 2 | AI-04 | integration | `npm test --prefix server -- --runInBand ai.service` | ❌ W0 | ⬜ pending |
| 78-02-03 | 02 | 2 | AI-05 | integration | `npm test --prefix server -- --runInBand ai.service ai.controller` | ❌ W0 | ⬜ pending |
| 78-03-01 | 03 | 3 | AI-03 | client integration | `npm run test:run --prefix client -- src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.ai-assist.test.tsx --run` | ❌ W0 | ⬜ pending |
| 78-03-02 | 03 | 3 | AI-03 | client component | `npm run test:run --prefix client -- src/features/resumes/components/build-resume/__tests__/AiBulletAssistDialog.test.tsx --run` | ❌ W0 | ⬜ pending |
| 78-03-03 | 03 | 3 | AI-06 | unit | `npm run test:run --prefix client -- src/features/resumes/utils/__tests__/resumeRenderModel.ai-overrides.test.ts --run` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `server/src/ai/__tests__/ollama.provider.spec.ts` — provider success/error/timeout coverage
- [ ] `server/src/ai/__tests__/ai.service.spec.ts` — prompt orchestration and `needs_more_detail` handling
- [ ] `server/src/ai/__tests__/ai.controller.spec.ts` — authenticated contract coverage
- [ ] `client/src/features/resumes/components/build-resume/__tests__/AiBulletAssistDialog.test.tsx` — compare/edit/apply/retry UI
- [ ] `client/src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.ai-assist.test.tsx` — draft apply/revert workflow
- [ ] `client/src/features/resumes/utils/__tests__/resumeRenderModel.ai-overrides.test.ts` — preview/export uses override text

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| AI explanation text feels credible and ATS-friendly | AI-03 | Tone quality is subjective even with automated schema checks | Run the feature against 2-3 real bullets, compare rationale quality, and confirm wording stays conservative and professional. |
| `needs_more_detail` responses avoid hallucinated metrics | AI-05 | Human review is needed to confirm claims were not invented | Try a vague bullet like `Helped improve team processes` and confirm the UI asks for stronger evidence instead of inventing impact. |
| Builder affordance feels integrated rather than bolted on | AI-03 | Layout/interaction quality is UX-sensitive | Open builder with and without a linked job, invoke AI from a bullet, and confirm the flow remains understandable on desktop and mobile widths. |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 90s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
