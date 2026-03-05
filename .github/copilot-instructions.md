# Copilot Instructions

## Mandates (required)

- All AI agents working on this project must follow the guidelines in `AGENTS.md`.
- Specifically, you must ensure that all relevant tests pass and there are no linting errors before completing a task.

## Import style (required)

- Always use absolute imports in app code.
- In the client app, use the `@/` alias rooted at `client/src`.
- Never introduce relative imports like `./...` or `../...` in `client/src` TypeScript files.

## Examples

- ✅ `import { useAppDispatch } from '@/app/hooks'`
- ✅ `import ResumeBuilder from '@/features/resumes/components/ResumeBuilder'`
- ❌ `import { useAppDispatch } from '../../app/hooks'`
- ❌ `import ResumeBuilder from '../ResumeBuilder'`

## Notes

- If moving files, update imports to remain absolute.
- Keep import paths stable and explicit; avoid ambiguous barrel re-exports unless already established in the codebase.
