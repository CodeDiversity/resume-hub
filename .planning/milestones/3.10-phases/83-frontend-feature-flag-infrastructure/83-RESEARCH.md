<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Build a generic typed hook contract now (AI first), with boolean-first usage ergonomics for consumers.
- Centralize frontend flag metadata/defaults in a single flag config module instead of scattering logic across components.
- Parse `VITE_AI_ENABLED` with strict semantics: only case-insensitive `true` enables AI; all other/missing/invalid values disable AI.
- Resolve the normalized client AI flag once at module load and reuse it across hook calls.
- `<AiFlagWrapper>` should default to rendering `null` when AI is disabled.
- Wrapper should support an optional custom fallback prop for contexts that need explicit replacement UI.
- Prefer children-based composition (`<AiFlagWrapper fallback={...}>...</AiFlagWrapper>`) over render props/HOC patterns.
- Place files in a dedicated frontend feature-flags module (not inside resumes-specific folders).
- Provide barrel exports for stable import paths.
- Frontend should fail closed by default to prevent accidental AI exposure on misconfigured builds.
- Add diagnostics for missing/invalid flag values as development-only warnings (quiet in production).

### Claude's Discretion
- Exact API naming between `useFeatureFlag('ai')` and any convenience alias (e.g., `useAiEnabled`) as long as generic-first + boolean-first ergonomics are preserved.
- Exact development warning message text and logging utility placement.
- Exact pilot integration location, as long as it proves hook/wrapper usage without pulling in full Phase 84 scope.
- Exact file split inside the feature-flags module (`config`, `hook`, `wrapper`, `index`) as long as discoverability and ownership remain clear.

### Deferred Ideas (OUT OF SCOPE)
- Runtime flag toggling without rebuild.
- Multi-flag admin/targeting system and per-user rollout controls.
- Broad phase-wide AI UI migration beyond one pilot integration in this phase.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| FLAG-06 | Centralized `useFeatureFlag` hook provides consistent access to AI flag | Hook contract pattern, env var parsing, module structure |
| FLAG-07 | Reusable `<AiFlagWrapper>` component enables DRY conditional rendering | Wrapper component pattern, fallback prop handling, children composition |
</phase_requirements>

# Phase 83: Frontend Feature Flag Infrastructure - Research

**Researched:** 2026-03-14
**Domain:** React/Vite frontend feature flag infrastructure
**Confidence:** HIGH

## Summary

Phase 83 implements centralized client-side AI feature flag infrastructure with two deliverables: a typed `useFeatureFlag` hook and a reusable `<AiFlagWrapper>` component. The codebase already has VITE_AI_ENABLED defined in `.env.example` with default `true`. The backend Phase 82 established strict parsing semantics (case-insensitive "true" enables AI). This phase follows the same pattern, centralizing flag state in a dedicated module with barrel exports for stable import paths.

**Primary recommendation:** Create `client/src/features/feature-flags/` module with config, hook, wrapper, and barrel export files. Use module-level flag resolution for performance, support optional fallback prop on wrapper, and implement development-only warnings for invalid/missing env values.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 19.2.0 | UI framework | Already in use |
| Vite | 7.3.1 | Build tool with env var support | Already in use |
| Vitest | 4.0.18 | Test framework | Already configured |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @testing-library/react | 16.3.2 | Component testing | Wrapper component tests |
| @testing-library/jest-dom | 6.9.1 | DOM matchers | Already in test setup |

**Installation:**
No additional packages needed - the phase uses React hooks and Vite's built-in `import.meta.env` for environment variables.

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/
├── feature-flags/
│   ├── config.ts           # Flag metadata, defaults, env parsing
│   ├── useFeatureFlag.ts   # Hook implementation
│   ├── AiFlagWrapper.tsx   # Component implementation
│   └── index.ts            # Barrel exports
```

### Pattern 1: Module-Level Flag Resolution
**What:** Resolve feature flags once at module load time, caching the result for all hook calls.
**When to use:** When flags are set at build time via environment variables and won't change during app runtime.
**Example:**
```typescript
// config.ts
import.meta.env.VITE_AI_ENABLED as string | undefined;

// Parse with strict semantics: only "true" (case-insensitive) enables
const parseAiFlag = (value: string | undefined): boolean => {
  if (!value) return false;
  return value.toLowerCase() === 'true';
};

// Resolve once at module load
const aiEnabled = parseAiFlag(import.meta.env.VITE_AI_ENABLED);

// Export for reuse
export const featureFlags = {
  ai: aiEnabled,
} as const;

export type FlagName = keyof typeof featureFlags;
```

### Pattern 2: Typed Hook with Boolean-First Ergonomics
**What:** Generic hook returning boolean, with optional convenience alias.
**When to use:** When you need flag state in component logic (not just rendering).
**Example:**
```typescript
// useFeatureFlag.ts
import { featureFlags, type FlagName } from './config';

export function useFeatureFlag(flag: FlagName): boolean {
  return featureFlags[flag];
}

// Optional convenience alias
export const useAiEnabled = () => useFeatureFlag('ai');
```

### Pattern 3: Wrapper Component with Children and Fallback
**What:** React component that conditionally renders children or fallback based on flag state.
**When to use:** Default pattern for gating AI-facing UI - renders null when disabled.
**Example:**
```typescript
// AiFlagWrapper.tsx
import { useAiEnabled } from './useFeatureFlag';

interface AiFlagWrapperProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function AiFlagWrapper({ children, fallback = null }: AiFlagWrapperProps) {
  const isAiEnabled = useAiEnabled();

  if (!isAiEnabled) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
```

### Anti-Patterns to Avoid
- **Runtime flag fetching:** Don't build API calls to fetch flags at runtime - this phase uses build-time env vars only.
- **Scattered flag logic:** Don't check `import.meta.env.VITE_AI_ENABLED` directly in components - always use the centralized hook/config.
- **Defaulting to true for missing values:** The phase specifies strict semantics - only explicit "true" enables, all else disables (fail-closed).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Env var parsing | Custom parsing logic | Centralized config with strict semantics | Ensures consistency across codebase |
| Boolean flag access | Direct env var checks | Typed hook | Type safety, single source of truth |
| Conditional rendering | Scattered if/else in components | Wrapper component | DRY, consistent behavior |

**Key insight:** Feature flags require consistency to be effective. Scattered checks lead to inconsistent behavior and hard-to-debug issues when changing flag state.

## Common Pitfalls

### Pitfall 1: Environment Variable Type Coercion
**What goes wrong:** `import.meta.env.VITE_*` returns strings, so truthy checks like `if (envVar)` fail for the string "false".
**Why it happens:** Vite inlines env vars as strings at build time. Even `VITE_AI_ENABLED=false` becomes the string `"false"`.
**How to avoid:** Use strict equality check against lowercase "true" (already in backend Phase 82, replicated in this phase).
**Warning signs:** AI features enabled despite setting `VITE_AI_ENABLED=false`.

### Pitfall 2: Development vs Production Mismatch
**What goes wrong:** Flag works in dev but behaves differently in production build.
**Why it happens:** Env vars are inlined at build time - different `.env` files may be used for dev vs prod.
**How to avoid:** Document in `.env.example` that flag applies to both dev and prod. Consider adding runtime warning if env var is undefined in development.
**Warning signs:** Works locally but fails in deployed environment.

### Pitfall 3: Missing Barrel Exports
**What goes wrong:** Import paths become unwieldy or inconsistent across the codebase.
**Why it happens:** Each component imports from specific files instead of a central export point.
**How to avoid:** Create `index.ts` with re-exports from all feature-flags modules.
**Warning signs:** Multiple import styles: `@/features/feature-flags/useFeatureFlag` vs `@/features/feature-flags/config`.

## Code Examples

### Flag Configuration (config.ts)
```typescript
// client/src/features/feature-flags/config.ts

/**
 * Parse VITE_AI_ENABLED with strict semantics.
 * Only case-insensitive "true" enables AI.
 * All other values (undefined, "false", "1", etc.) disable AI.
 */
const parseAiFlag = (value: string | undefined): boolean => {
  if (!value) return false;
  return value.toLowerCase() === 'true';
};

// Development-only warning for missing/invalid values
if (import.meta.env.DEV && import.meta.env.VITE_AI_ENABLED === undefined) {
  console.warn(
    '[Feature Flags] VITE_AI_ENABLED is not set. AI features will be disabled. ' +
    'Add VITE_AI_ENABLED=true to your .env file to enable AI features.'
  );
}

if (import.meta.env.DEV && import.meta.env.VITE_AI_ENABLED !== undefined &&
    import.meta.env.VITE_AI_ENABLED.toLowerCase() !== 'true' &&
    import.meta.env.VITE_AI_ENABLED.toLowerCase() !== 'false') {
  console.warn(
    `[Feature Flags] VITE_AI_ENABLED has unexpected value "${import.meta.env.VITE_AI_ENABLED}". ` +
    'Only "true" or "false" are valid. AI features will be disabled.'
  );
}

// Resolve once at module load
const resolvedAiEnabled = parseAiFlag(import.meta.env.VITE_AI_ENABLED);

/**
 * Centralized feature flag configuration.
 * Add new flags here for future expansion.
 */
export const featureFlags = {
  ai: resolvedAiEnabled,
} as const;

export type FlagName = keyof typeof featureFlags;

/**
 * Type-safe flag metadata for future extensibility
 */
export const flagMetadata = {
  ai: {
    name: 'AI Features',
    description: 'Enables AI-powered features like bullet rewriting',
  },
} as const;
```

### Hook Implementation (useFeatureFlag.ts)
```typescript
// client/src/features/feature-flags/useFeatureFlag.ts
import { featureFlags, type FlagName } from './config';

/**
 * Generic hook to access feature flag state.
 * @param flag - The name of the flag to check
 * @returns boolean indicating whether the feature is enabled
 */
export function useFeatureFlag(flag: FlagName): boolean {
  return featureFlags[flag];
}

/**
 * Convenience hook specifically for AI feature flag.
 * Provides boolean-first ergonomics.
 */
export const useAiEnabled = (): boolean => useFeatureFlag('ai');
```

### Wrapper Component (AiFlagWrapper.tsx)
```typescript
// client/src/features/feature-flags/AiFlagWrapper.tsx
import { useAiEnabled } from './useFeatureFlag';

interface AiFlagWrapperProps {
  children: React.ReactNode;
  /**
   * Content to render when AI is disabled.
   * Defaults to null (renders nothing).
   */
  fallback?: React.ReactNode;
}

/**
 * Wrapper component that conditionally renders children based on AI flag state.
 * - When AI enabled: renders children
 * - When AI disabled: renders fallback (default: null)
 *
 * Usage:
 * <AiFlagWrapper>
 *   <AiRewriteButton />
 * </AiFlagWrapper>
 *
 * <AiFlagWrapper fallback={<span>AI disabled</span>}>
 *   <AiFeature />
 * </AiFlagWrapper>
 */
export function AiFlagWrapper({ children, fallback = null }: AiFlagWrapperProps) {
  const isAiEnabled = useAiEnabled();

  if (!isAiEnabled) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
```

### Barrel Export (index.ts)
```typescript
// client/src/features/feature-flags/index.ts
export { featureFlags, flagMetadata, type FlagName } from './config';
export { useFeatureFlag, useAiEnabled } from './useFeatureFlag';
export { AiFlagWrapper } from './AiFlagWrapper';
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Direct env var checks in components | Centralized config + hook | This phase | Consistent flag access, type safety |
| No development diagnostics | Dev-only console warnings | This phase | Faster debugging of misconfiguration |
| Inline conditional rendering | Wrapper component pattern | This phase | DRY, reusable conditional UI |

**Deprecated/outdated:**
- Hardcoding feature flag logic in individual components - replaced by centralized module
- Truthy checks for env vars (`if (val)`) - replaced by strict "true" parsing

## Open Questions

1. **Should wrapper support render function instead of children?**
   - What we know: CONTEXT.md specifies children-based composition as preferred pattern
   - What's unclear: Any need for render props in future?
   - Recommendation: Start with children-only; add render prop support if needed in future phases

2. **Should flag config include runtime override capability?**
   - What we know: CONTEXT.md defers runtime toggling to future phase
   - What's unclear: How important is this for v3.10?
   - Recommendation: Build-time only for now; architecture supports adding runtime override later

3. **Should development warnings use a logging utility?**
   - What we know: No existing logging utility in client
   - What's unclear: Any need for structured logging?
   - Recommendation: Use console.warn directly; create utility if logging patterns emerge

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.0.18 |
| Config file | client/vitest.config.ts |
| Quick run command | `npm run test:run` |
| Full suite command | `npm run test:run` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| FLAG-06 | useFeatureFlag hook returns correct boolean | unit | `npm run test:run -- feature-flags/useFeatureFlag` | New file |
| FLAG-07 | AiFlagWrapper renders children when enabled | unit | `npm run test:run -- feature-flags/AiFlagWrapper` | New file |
| FLAG-06 | Config parses VITE_AI_ENABLED correctly | unit | `npm run test:run -- feature-flags/config` | New file |

### Sampling Rate
- **Per task commit:** `npm run test:run -- feature-flags/`
- **Per wave merge:** `npm run test:run`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `client/src/features/feature-flags/config.ts` - Flag configuration with strict parsing
- [ ] `client/src/features/feature-flags/useFeatureFlag.ts` - Hook implementation
- [ ] `client/src/features/feature-flags/AiFlagWrapper.tsx` - Wrapper component
- [ ] `client/src/features/feature-flags/index.ts` - Barrel exports
- [ ] Test files for each module above

## Sources

### Primary (HIGH confidence)
- Existing codebase patterns from ProtectedRoute.tsx - wrapper component pattern reference
- Existing codebase hooks.ts - typed hook pattern reference
- Vite documentation - import.meta.env behavior
- Backend Phase 82 ai-enabled.guard.ts - strict parsing semantics

### Secondary (MEDIUM confidence)
- Vitest documentation - testing patterns (already in use in codebase)
- React testing-library - component testing patterns (already in use in codebase)

### Tertiary (LOW confidence)
- N/A - All sources verified from existing codebase

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Uses existing test framework (Vitest) and React patterns already in codebase
- Architecture: HIGH - Based on locked decisions from CONTEXT.md, follows existing codebase patterns
- Pitfalls: HIGH - Known Vite behavior (string env vars), verified against existing codebase usage

**Research date:** 2026-03-14
**Valid until:** 2026-04-14 (30 days for stable patterns)
