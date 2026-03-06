# Deferred Items

## 2026-03-06 - Plan 48-03 Task 2 verification blocker (out of scope)

- `npm run build --prefix client` fails due pre-existing TypeScript/test typing issues outside `client/src/features/jobs/jobsApi.ts`.
- Representative failures include:
  - `src/features/resumes/hooks/useResumeBuilder.ts` missing required `isPublic`.
  - `src/features/bullets/**/*.test.ts*` shape mismatches (`content`, `strength`, etc.).
  - `src/features/resumes/**/*.test.ts*` fixture/type drift (`order`, `select-content`, `global`, `Resume`).
  - `src/services/**/*.test.ts` mocked API typing issues.
  - `tsconfig.test.json` invalid wildcard entry (`src/test/**`).
- No build errors were introduced from the Task 2 API type updates; failures originate in unrelated modules.
