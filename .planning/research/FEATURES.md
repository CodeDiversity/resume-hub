# Feature Research: AI Feature Flag System

**Domain:** System-level feature flag for toggling AI capabilities on/off
**Researched:** 2026-03-14
**Confidence:** HIGH
**Project:** Resume Hub v3.10

## Feature Landscape

### Table Stakes (Required for v3.10)

Features that must be implemented for the milestone to succeed. Missing these = feature flag does not work.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Environment variable `AI_ENABLED` on server | Controls backend AI endpoint availability | LOW | Uses existing NestJS ConfigModule |
| Environment variable `VITE_AI_ENABLED` on client | Controls frontend UI rendering | LOW | Uses existing Vite env var pattern |
| Backend API guard for AI endpoints | Prevents AI calls when disabled, returns appropriate error | MEDIUM | Requires guard on each AI route |
| Frontend conditional rendering for AI UI elements | Hides rewrite buttons, dialogs, and related UI | MEDIUM | Multiple components across the app |
| Graceful degradation | App works fully without AI - all core features functional | MEDIUM | Resume builder, bullets, applications all work |

### Feature Flag Categories

The quality gate asked about "system flag vs user preference". This is a **system-level only** flag:

| Flag Type | Implementation | When to Use |
|-----------|----------------|-------------|
| **System-level** (this milestone) | Single env var controls all users | Deploy-time toggle, A/B testing, compliance |
| User preference | Per-user database flag | Optional user settings, opt-in features |

**Decision:** System-level only for v3.10. User preference is out of scope because:
- No requirement for per-user AI toggle
- Single-tenant SaaS - whole app uses same setting
- Simpler to implement and maintain

### Components Requiring Conditional Rendering

Based on codebase analysis, the following AI-related components must be hidden when flag is disabled:

| Component | File Path | What to Hide |
|-----------|-----------|--------------|
| AiRewriteDialog | `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx` | Entire dialog |
| AI Rewrite button | `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` | Rewrite action buttons |
| JobAnalysisView | `client/src/features/jobs/components/JobAnalysisView.tsx` | AI analysis panel |
| EnhancedSuggestionItem | `client/src/features/jobs/components/EnhancedSuggestionItem.tsx` | AI-enhanced job suggestions |
| InterviewStats AI indicators | `client/src/features/interviews/components/InterviewStats.tsx` | AI-powered insights |

### API Endpoints Requiring Guards

| Endpoint | Controller | Guard Action |
|----------|------------|--------------|
| POST /resumes/:id/ai-rewrite | `server/src/resumes/resume-ai.controller.ts` | Return 503 or 400 when disabled |
| GET /analysis/:jobId | Analysis controllers | Return empty/skip when disabled |

## Differentiators (Out of Scope for v3.10)

Features that could be added later but are not required for the current milestone.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Per-user AI preference toggle | Users can opt-in/out of AI | HIGH | Requires database migration, user settings UI |
| Gradual rollout (percentage) | Safely enable for subset of users | HIGH | Requires external feature flag service |
| A/B testing framework | Test AI vs non-AI behavior | HIGH | Requires analytics + flag service |
| Feature-level flags | Toggle specific AI features | MEDIUM | Too granular for current needs |

## Anti-Features (What NOT to Build)

| Feature | Why Not | Alternative |
|---------|---------|-------------|
| Per-user AI toggle | Not in requirements; adds database and UI complexity | System-level env var suffices |
| Runtime flag toggling | Requires restart or hot reload; env var is deploy-time | Use env var for simplicity |
| Analytics on flag usage | No business requirement | Defer if needed later |
| Multi-feature flags | Only one feature (AI) being toggled | Single boolean flag |

## Feature Dependencies

```
[Environment Variables]
    └──required by──> [Backend API Guard]
    └──required by──> [Frontend Conditional Rendering]

[Backend API Guard]
    └──protects──> [AI Endpoints]

[Frontend Conditional Rendering]
    └──uses──> [Env Var State]
```

### Dependency Notes

- **Env vars required by both layers:** Server needs `AI_ENABLED`, client needs `VITE_AI_ENABLED` - these must be set together
- **Frontend depends on build-time env:** Vite inlines env vars at build time - client needs rebuild when changing
- **Backend guard must be on all AI routes:** Missing guard on any endpoint = feature not fully disabled

## MVP Definition

### Launch With (v3.10)

- [ ] Server env var `AI_ENABLED` controls AI endpoint availability
- [ ] Client env var `VITE_AI_ENABLED` controls UI rendering
- [ ] Backend guard returns appropriate error (503/400) when AI disabled
- [ ] Frontend hides all AI rewrite buttons and dialogs when disabled
- [ ] App fully functional without AI - all core features work

### Add After Validation (v3.x)

- [ ] Per-user AI preference toggle (if requirement emerges)
- [ ] Gradual rollout capability (if needed for safety)

### Future Consideration (v4+)

- [ ] A/B testing framework
- [ ] Feature-level toggles for individual AI capabilities

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Server env var + API guard | HIGH | LOW | P1 |
| Client env var + UI hiding | HIGH | MEDIUM | P1 |
| Graceful degradation | HIGH | MEDIUM | P1 |
| Per-user preference | MEDIUM | HIGH | P3 |
| Gradual rollout | MEDIUM | HIGH | P3 |

**Priority key:**
- P1: Must have for v3.10 launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Implementation Complexity Notes

### Simple (Low Complexity)

1. **Environment variables**
   - Add to `.env` files
   - No new packages needed
   - Already using NestJS ConfigModule

### Medium Complexity

2. **Backend API guards**
   - Create NestJS guard
   - Apply to existing AI endpoints
   - Handle error responses consistently

3. **Frontend conditional rendering**
   - Multiple components to update
   - Must identify all AI-related UI elements
   - Test both enabled and disabled states

### High Complexity (Out of Scope)

4. **Per-user preferences**
   - Database schema changes
   - User settings UI
   - Sync between system and user preferences

## Sources

- `.planning/PROJECT.md` — milestone requirements and scope
- `.planning/research/STACK.md` — technology approach for feature flags
- `server/src/resumes/resume-ai.controller.ts` — existing AI endpoints
- `client/src/features/resumes/components/build-resume/AiRewriteDialog.tsx` — existing AI UI
- `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` — rewrite workflow

---

*Feature research for: System-level AI feature flag toggle*
*Researched: 2026-03-14*
