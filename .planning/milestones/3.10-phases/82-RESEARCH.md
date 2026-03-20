# Research: Phase 82 - Backend Feature Flag Infrastructure

## Objective
Implement system-wide feature flags to control AI functionality.

## Identified AI Endpoints
Based on `v3.10-ROADMAP.md` and codebase analysis:
- `POST /resumes/ai/bullet-rewrite` (in `ResumeAiController`)
- `GET /jobs/:id/analysis` (in `JobsController`)
- `POST /parser/analyze` (in `ParserController`)

## Design Considerations
- **Environment Variables**:
  - Backend: `AI_ENABLED` (default: `true`)
  - Frontend: `VITE_AI_ENABLED` (default: `true`)
- **Backend Guard**:
  - `AiEnabledGuard` which reads `AI_ENABLED` from `ConfigService`.
  - Should return `503 Service Unavailable` when disabled.
- **Frontend consumption**:
  - Vite inlines `VITE_` variables at build time.
  - Need to ensure it's documented in `.env.example`.

## Implementation Strategy
1. Create `.env.example` in root with default `AI_ENABLED=true` and `VITE_AI_ENABLED=true`.
2. Implement `AiEnabledGuard` in `server/src/common/guards/ai-enabled.guard.ts`.
3. Apply `AiEnabledGuard` to `ResumeAiController`, `JobsController` (analyze only), and `ParserController`.
4. Verify `AI_ENABLED` value via `ConfigService`.

## Verification Plan
1. Test `AI_ENABLED=true` (default):
   - All AI endpoints should work as before.
2. Test `AI_ENABLED=false`:
   - AI endpoints should return 503.
   - Core features should still work.
3. Verify `.env.example` documentation.
