# Deferred Items

## 2026-03-03 — Plan 30-01 verification blocker (out of scope)

- `cd client && npm run build` fails due pre-existing TypeScript issues outside Phase 30 plan scope (e.g., `src/components/resume/ResumeBuilder.tsx`, `src/test/setup.ts`, multiple existing test/type files).
- Not auto-fixed to preserve scope boundary; Phase 30 work remains validated by targeted theme contract tests.
