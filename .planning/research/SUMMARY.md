# Project Research Summary

**Project:** Resume Hub v3.10 AI Feature Flag
**Domain:** System-level feature flag for toggling AI capabilities
**Researched:** 2026-03-14
**Confidence:** HIGH

## Executive Summary

This research addresses implementing a system-level feature flag to toggle AI capabilities on/off across the Resume Hub application. The recommended approach uses native environment variables - no external libraries are needed because the project already has NestJS ConfigModule and Vite infrastructure in place.

The implementation requires changes in two layers: server-side (NestJS guard protecting AI endpoints) and client-side (React components with conditional rendering). The critical insight from research is that frontend and backend flags must be synchronized - disabling in one layer while enabled in the other creates security gaps and inconsistent user experiences.

Key risks include: (1) Vite inlines environment variables at build time, so frontend requires rebuild when changing the flag; (2) Both layers must implement checks to prevent users from bypassing disabled features via direct API calls; (3) All AI-related UI elements must be identified and hidden, not just primary buttons.

## Key Findings

### Recommended Stack

**No new packages required.** The project already has all necessary infrastructure:

- **@nestjs/config** (v4.0.3) — Server-side configuration via `ConfigService.get('AI_ENABLED')`
- **Vite** (v7.3.1) — Client-side env vars with `VITE_` prefix, inlined at build time
- **React 19** — Standard conditional rendering patterns
- **Redux Toolkit** — Optional state management for flag values

External feature flag services (LaunchDarkly, Split, Unleash) are overkill for a single boolean toggle with no gradual rollout or per-user targeting requirements.

### Expected Features

**Must have (table stakes):**
- Server env var `AI_ENABLED` controls backend API availability
- Client env var `VITE_AI_ENABLED` controls frontend UI rendering
- Backend API guard returns 503/400 when AI disabled
- Frontend hides all AI rewrite buttons, dialogs, badges, and tooltips
- Graceful degradation — app fully functional without AI

**Should have (differentiators):**
- Centralized flag module for consistent access across components
- Reusable `<AiFlagWrapper>` component for DRY conditional rendering

**Defer (v2+):**
- Per-user AI preference toggle (requires database + UI)
- Gradual rollout / A/B testing framework
- Feature-level flags for individual AI capabilities

### Architecture Approach

The architecture uses a two-layer guard pattern:

1. **Server Guard** (`AiEnabledGuard`) — NestJS guard that checks `AI_ENABLED` env var before allowing access to AI endpoints
2. **Client Hook** (`useFeatureFlag`) — React hook exposing flag state; components use `<AiFlagWrapper>` for conditional rendering

Data flows from user action → client flag check → API call → server guard → Ollama service. Both layers must validate the flag to prevent bypass.

### Critical Pitfalls

1. **Environment variables bundled at build time (React)** — Changing `.env` after build does not update React app values. Vite inlines `VITE_*` variables at build time. Prevention: Rebuild and redeploy when toggling, or use a config endpoint for runtime toggling.

2. **Frontend/backend flag desync** — Frontend hides AI UI but backend still accepts requests, or vice versa. Prevention: Implement flag check in BOTH layers. Backend should return 403 when AI disabled.

3. **Incomplete UI hiding** — AI buttons hidden but badges, tooltips, or hints remain visible. Prevention: Audit all AI-related UI elements (badges, tooltips, empty states) and create a wrapper component.

4. **Scattered feature flag checks** — Flag checked in multiple files leads to inconsistency. Prevention: Centralize in `client/src/config/features.ts` and `server/src/config/features.ts`.

5. **Not testing both states** — Only tested with AI enabled, broken disabled state ships. Prevention: Add test cases for both enabled and disabled states.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Backend API Protection
**Rationale:** Server-side guard must be in place first to prevent API access when AI is disabled. This is the security foundation.
**Delivers:** `AiEnabledGuard` in NestJS, applied to existing AI endpoints (`resume-ai.controller.ts`).
**Addresses:** FEATURES.md — Backend API guard, server env var
**Avoids:** PITFALLS.md — Frontend/backend desync, missing error handling

### Phase 2: Frontend Flag Infrastructure
**Rationale:** Client needs infrastructure to read and expose flag state before UI components can use it.
**Delivers:** `useFeatureFlag` hook, optional Redux slice for flag state, `<AiFlagWrapper>` component.
**Addresses:** ARCHITECTURE.md — Client-side hook and wrapper pattern
**Avoids:** PITFALLS.md — Scattered checks

### Phase 3: UI Conditional Rendering
**Rationale:** With infrastructure in place, update all AI-related components to respect the flag.
**Delivers:** Updated components: AiRewriteDialog, BuildResumeWorkflow, JobAnalysisView, EnhancedSuggestionItem, InterviewStats.
**Addresses:** FEATURES.md — Frontend conditional rendering
**Avoids:** PITFALLS.md — Incomplete UI hiding

### Phase 4: Testing and Documentation
**Rationale:** Verify both enabled and disabled states work correctly; document deployment requirements.
**Delivers:** Test cases for both flag states, README updates about rebuild requirement.
**Avoids:** PITFALLS.md — Not testing both states

### Phase Ordering Rationale

- Backend-first: Guarding the API provides security guarantee regardless of frontend state
- Infrastructure before UI: Components need the hook/wrapper before they can use it
- UI updates grouped: All AI components updated together to ensure complete hiding
- Testing last: Must have full implementation before testing both states

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 3 (UI Updates):** May need to identify additional AI-related components not in initial audit — plan for discovery time

Phases with standard patterns (skip research-phase):
- **Phase 1 (Backend):** Standard NestJS guard pattern, well-documented
- **Phase 2 (Infrastructure):** Standard React hook pattern
- **Phase 4 (Testing):** Standard unit/integration testing approach

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Uses existing infrastructure (NestJS Config, Vite env vars) |
| Features | HIGH | Clear requirements, identified all components needing updates |
| Architecture | HIGH | Standard patterns (guards, hooks, wrapper components) |
| Pitfalls | HIGH | Well-documented from industry best practices |

**Overall confidence:** HIGH

### Gaps to Address

- **Component audit completeness:** Initial audit identified major AI components, but additional discovery may be needed during Phase 3. Handle by allocating time for comprehensive audit during UI update phase.
- **Testing infrastructure:** Existing test setup should accommodate both flag states. May need to verify test suite supports environment variable mocking.

## Sources

### Primary (HIGH confidence)
- NestJS ConfigModule: https://docs.nestjs.com/techniques/configuration
- Vite Environment Variables: https://vite.dev/guide/env-and-mode
- NestJS Guards: https://docs.nestjs.com/guards

### Secondary (MEDIUM confidence)
- Feature flag implementation patterns from industry best practices

### Tertiary (LOW confidence)
- React feature flag patterns: https://flagsmith.com/blog/react-feature-flags/ (reference for patterns, not needed for implementation)

---
*Research completed: 2026-03-14*
*Ready for roadmap: yes*
