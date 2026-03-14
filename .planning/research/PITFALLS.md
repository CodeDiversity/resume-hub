# Domain Pitfalls: Feature Flag Implementation

**Domain:** React/Express Feature Flags
**Researched:** 2026-03-14
**Project:** Resume Hub v3.10 AI Feature Flag

---

## Critical Pitfalls

Mistakes that cause rewrites, security issues, or broken user experiences.

### Pitfall 1: Environment Variables Bundled at Build Time (React)

**What goes wrong:** Changing `.env` after build does not update React app values.

**Why it happens:** Vite (and Webpack) inline `import.meta.env` values at build time. The running app reads the values from build time, not from the current `.env` file.

**Consequences:**
- Feature flag appears to not work in production
- Changes require rebuilds to take effect
- Developers confused why changes to `.env` don't update the running app

**Prevention:**
- Use a runtime configuration approach if dynamic toggling is needed
- For simple on/off: Rebuild and redeploy when toggling
- For runtime toggles without rebuild: Use a config endpoint or feature flag service
- Document that `VITE_*` variables are baked in at build time

**Detection:** Changes to `.env` don't reflect in the app without rebuild.

---

### Pitfall 2: Frontend/Backend Flag Desync

**What goes wrong:** Frontend hides AI UI but backend still accepts AI requests, or vice versa.

**Why it happens:** Implementing feature flag in only one layer (frontend OR backend) without ensuring consistency.

**Consequences:**
- Users can call API directly (bypassing UI) to access disabled features
- Inconsistent user experience
- Potential security issue if AI endpoints expose data when disabled

**Prevention:**
- Implement flag check in BOTH frontend AND backend
- Backend should return appropriate error (e.g., 403 Service Unavailable) when AI is disabled
- Frontend should disable UI elements AND prevent API calls
- Create a shared config module or use the same source for both

**Detection:** API returns success when UI shows feature as disabled.

---

### Pitfall 3: Missing Error Handling for Disabled Features

**What goes wrong:** App crashes or shows uncaught errors when AI feature is disabled.

**Why it happens:** Code assumes AI is always available and doesn't handle the disabled case gracefully.

**Consequences:**
- Users see error toasts or blank screens
- Poor user experience
- Confusing error messages ("Network error" instead of "Feature unavailable")

**Prevention:**
- Always handle the "feature disabled" case in API responses
- Return user-friendly messages: "AI features are currently unavailable"
- Wrap AI-specific code with feature flag checks
- Create fallback UI states for disabled features

**Detection:** Console errors or network error toasts when AI is disabled.

---

## Moderate Pitfalls

### Pitfall 4: Scattered Feature Flag Checks

**What goes wrong:** Feature flag checked in multiple unrelated files, making maintenance difficult.

**Why it happens:** No centralized feature flag module; each component implements its own check.

**Consequences:**
- Inconsistent implementation across the app
- Easy to miss adding the check in new AI features
- Difficult to update the flag name or behavior

**Prevention:**
- Create a centralized feature flag module:
  ```typescript
  // client/src/config/features.ts
  export const isAiEnabled = import.meta.env.VITE_AI_ENABLED === 'true';

  // server/src/config/features.ts
  export const isAiEnabled = process.env.AI_ENABLED === 'true';
  ```
- Export a hook for React: `useFeatureFlag('ai')`
- Import from centralized location in all files

**Detection:** Feature flag logic duplicated across 3+ files.

---

### Pitfall 5: Not Considering Cache and Persistence

**What goes wrong:** Cached data contains AI-generated content when flag is disabled.

**Why it happens:** Browser cache or server cache stores AI results that appear when feature is disabled.

**Consequences:**
- Users see AI-generated content even when AI is disabled
- Confusing UX where some bullets look "enhanced" but AI is disabled

**Prevention:**
- Clear relevant caches when toggling feature off
- Consider caching strategy: invalidate AI-related cache on flag change
- For server-side caching: Add cache key including feature flag state

**Detection:** AI-generated content visible with feature disabled after previous enable.

---

### Pitfall 6: Incomplete UI Hiding

**What goes wrong:** AI buttons hidden but related UI elements (badges, tooltips, hints) remain visible.

**Why it happens:** Only checking main AI buttons/panels, forgetting secondary UI elements.

**Consequences:**
- Confusing UI with unexplained elements
- Users wonder what "enhanced" badges mean
- Partially hidden features create cognitive load

**Prevention:**
- Audit all AI-related UI elements:
  - Rewrite buttons and dialogs
  - Badges showing "AI enhanced"
  - Tooltips mentioning AI
  - Empty states referencing AI
  - Navigation items
- Create a reusable `<AiFeature>` wrapper component that conditionally renders children

**Detection:** UI elements referencing AI visible with feature disabled.

---

## Minor Pitfalls

### Pitfall 7: Not Testing Both States

**What goes wrong:** Only tested with AI enabled, shipping broken disabled state.

**Why it happens:** Developers test the happy path (feature on) and skip testing disabled state.

**Prevention:**
- Add test cases for both enabled and disabled states
- CI should run tests in both configurations if possible
- Document the expected behavior for each state

---

### Pitfall 8: Boolean String Mismatch

**What goes wrong:** `AI_ENABLED=true` doesn't work because code checks for `'true'` string.

**Why it happens:** Environment variables are always strings; `true` becomes `"true"` but code may expect strict string comparison.

**Prevention:**
- Explicit comparison: `process.env.AI_ENABLED === 'true'`
- Or use proper boolean conversion: `process.env.AI_ENABLED === 'true'`
- Document the expected value in `.env` (e.g., `AI_ENABLED=true` not `AI_ENABLED=1`)

---

### Pitfall 9: Forgetting Serverless/Cold Start Issues

**What goes wrong:** In serverless deployments, environment variables may not reload on warm starts.

**Why it happens:** Some serverless platforms cache the container; env changes require new deployment.

**Prevention:**
- For this project (Express server, not serverless): Not applicable
- If deploying to Vercel/Netlify/etc: Plan for rebuilds on env change

---

## Phase-Specific Warnings

| Phase Topic | Likely Pitfall | Mitigation |
|-------------|---------------|------------|
| Backend API protection | Missing flag check in AI endpoints | Add early return in controller/service |
| Frontend UI | Incomplete hiding of AI elements | Audit all AI-related components |
| Shared config | Flag value mismatch between FE/BE | Use shared config module or document clearly |
| Testing | Only testing enabled state | Add test for disabled state |
| Build/deploy | Env change not taking effect | Document rebuild requirement for React |

---

## Recommendations for This Project

1. **Centralize the feature flag** in both client and server:
   - `client/src/config/features.ts`
   - `server/src/config/features.ts`

2. **Backend:** Add flag check in `ResumeAiController`:
   ```typescript
   @Post('bullet-rewrite')
   async rewriteBullet(...) {
     if (!isAiEnabled()) {
       throw new HttpException('AI features are disabled', 503);
     }
     // existing logic
   }
   ```

3. **Frontend:** Create a hook or component:
   ```typescript
   // useAiFeature.ts
   import { isAiEnabled } from '@/config/features';
   export const useAiFeature = () => isAiEnabled;
   ```

4. **Audit list for AI UI elements:**
   - `AiRewriteDialog.tsx` - Main rewrite dialog
   - `BuildResumeWorkflow.tsx` - AI workflow components
   - Any "AI enhanced" badges
   - Tooltips mentioning AI
   - Empty states referencing AI

5. **Document:** Add to README or deployment docs that changing `AI_ENABLED` requires rebuild for frontend.

---

## Sources

- Feature flag implementation patterns from industry best practices
- Vite environment variable documentation
- React feature flag common patterns
- Project context: Resume Hub v3.9 with AI rewrite functionality in `client/src/services/resumeAi.ts` and `server/src/resumes/resume-ai.controller.ts`
