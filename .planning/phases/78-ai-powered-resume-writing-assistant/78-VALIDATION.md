---
phase: 78
slug: ai-powered-resume-writing-assistant
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-13
---

# Phase 78 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest + Jest |
| **Config file** | `client/vitest.config.ts`, `server/jest` defaults |
| **Quick run command** | `npm run test:run --prefix client -- src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.test.tsx --run` |
| **Full suite command** | `npm run lint:ci && npm run test:ci` |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run the task-specific targeted test command from the plans.
- **After every plan wave:** Run `npm run lint:ci && npm run test:ci`
- **Before `$gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 90 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 78-01-01 | 78-01 | 1 | AI-02 | unit | `cd server && npm test -- --runInBand --runTestsByPath src/ai/__tests__/ollama-resume-writer.service.spec.ts` | ❌ W0 | ⬜ pending |
| 78-01-02 | 78-01 | 1 | AI-02, AI-03 | unit | `cd server && npm test -- --runInBand --runTestsByPath src/ai/__tests__/resume-ai.prompt.spec.ts` | ❌ W0 | ⬜ pending |
| 78-02-01 | 78-02 | 2 | AI-03, AI-05 | controller | `cd server && npm test -- --runInBand --runTestsByPath src/resumes/__tests__/resume-ai.controller.spec.ts` | ❌ W0 | ⬜ pending |
| 78-02-02 | 78-02 | 2 | AI-02, AI-03 | service | `cd server && npm test -- --runInBand --runTestsByPath src/resumes/__tests__/resume-ai.service.spec.ts` | ❌ W0 | ⬜ pending |
| 78-03-01 | 78-03 | 3 | AI-04 | reducer | `npm run test:run --prefix client -- src/features/resumes/redux/__tests__/builderSlice.ai.test.ts --run` | ❌ W0 | ⬜ pending |
| 78-03-02 | 78-03 | 3 | AI-04 | integration | `npm run test:run --prefix client -- src/features/resumes/utils/__tests__/resumeRenderModel.ai.test.ts --run` | ❌ W0 | ⬜ pending |
| 78-03-03 | 78-03 | 3 | AI-01, AI-04, AI-05 | component | `npm run test:run --prefix client -- src/features/resumes/components/build-resume/__tests__/AiRewriteDialog.test.tsx src/features/resumes/components/build-resume/__tests__/BuildResumeWorkflow.test.tsx --run` | ❌ W0 | ⬜ pending |
| 78-03-04 | 78-03 | 3 | AI-06 | full | `npm run lint:ci && npm run test:ci` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `server/src/ai/__tests__/ollama-resume-writer.service.spec.ts` — service contract coverage for structured Ollama responses
- [ ] `server/src/ai/__tests__/resume-ai.prompt.spec.ts` — prompt guard coverage for non-fabrication instructions
- [ ] `server/src/resumes/__tests__/resume-ai.controller.spec.ts` — authenticated route and payload validation coverage
- [ ] `server/src/resumes/__tests__/resume-ai.service.spec.ts` — request orchestration and error normalization coverage
- [ ] `client/src/features/resumes/redux/__tests__/builderSlice.ai.test.ts` — draft override reducer behavior
- [ ] `client/src/features/resumes/utils/__tests__/resumeRenderModel.ai.test.ts` — render-model override precedence and revert behavior
- [ ] `client/src/features/resumes/components/build-resume/__tests__/AiRewriteDialog.test.tsx` — compare/edit/accept/revert UI flow

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Compare view clearly shows original vs rewrite before acceptance | AI-01 | UX clarity and copy quality are subjective | Open builder, request rewrite for one bullet, confirm both texts are visible and distinct before accepting |
| Rationale feels credibility-preserving rather than hype-driven | AI-03 | Tone quality is hard to assert mechanically | Generate rewrite with and without job context and confirm rationale explains wording changes without inventing impact |
| Revert action is discoverable during the same session | AI-04 | Interaction affordance is visual | Accept a rewrite, verify preview changes, then revert and confirm original text returns |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all missing references
- [ ] No watch-mode flags
- [ ] Feedback latency < 90s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
