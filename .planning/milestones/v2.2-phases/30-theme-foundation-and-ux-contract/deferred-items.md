# Deferred Items

## 2026-03-03 — Plan 30-01 verification blocker (out of scope)

- `cd client && npm run build` fails due pre-existing TypeScript issues outside Phase 30 plan scope (e.g., `src/components/resume/ResumeBuilder.tsx`, `src/test/setup.ts`, multiple existing test/type files).
- Not auto-fixed to preserve scope boundary; Phase 30 work remains validated by targeted theme contract tests.

## 2026-03-03 — Plan 30-02 verification blocker (out of scope)

- `cd client && npm run build` still fails due the same broad pre-existing TypeScript/type-check debt outside navigation scope (onboarding, resume, bullets, jobs, skills, and test setup files).
- Not auto-fixed because no failures originated from `client/src/components/navigation/*`; navigation behavior validated by targeted nav theme-state tests.
