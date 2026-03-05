# Deferred Items

## 2026-03-05 - Plan 42-02 execution

Out-of-scope issues discovered during `cd client && npm run build` verification:

- `client/src/features/jobs/components/JobAnalysisView.tsx`: multiple type errors (`SuggestionMetadata` shape and MUI Grid prop usage).
- `client/src/features/jobs/components/MatchComparison.tsx`: MUI Grid prop type errors.
- `client/src/features/jobs/jobsApi.ts`: TS1294 erasable syntax errors.
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`: missing `CreateSkillDto` / `UpdateSkillDto` types.
- `client/src/features/resumes/components/build-resume/steps/SelectContentStep.tsx`: unused variable warning promoted by TS config.
- `client/src/features/resumes/components/build-resume/steps/SelectProjectsStep.tsx`: MUI Grid prop type errors.
- `client/src/features/resumes/components/build-resume/steps/SelectSkillsStep.tsx`: MUI Grid prop type errors.
- `client/src/features/resumes/utils/clientMatcher.ts`: definite assignment error.
- `client/src/features/work-history/components/ImportDialog.tsx`: call signature mismatch.

These failures predate Task 42-02 file scope and were not auto-fixed.
