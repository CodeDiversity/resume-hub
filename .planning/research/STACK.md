# Technology Stack: AI Feature Flag

**Project:** Resume Hub v3.10
**Researched:** 2026-03-14
**Focus:** Stack additions for feature flags and conditional UI rendering
**Confidence:** HIGH

---

## Recommendation

**Use native environment variables** — No external library needed. The project already has all required infrastructure.

### Why Env Vars Are Right Here

| Criterion | Assessment |
|-----------|------------|
| **Complexity** | Simple on/off toggle — no gradual rollout needed |
| **Change frequency** | Changed rarely (dev toggle, production deploy) |
| **Audience** | Single-tenant SaaS — no per-user flags needed |
| **Existing stack** | NestJS Config + Vite already support env vars |

**External feature flag services** (LaunchDarkly, Split, Unleash) are overkill for:
- A single boolean flag
- No requirement for gradual rollouts
- No requirement for per-user targeting
- No analytics needed on flag usage

---

## Current Stack (No New Packages Required)

### Backend: NestJS with ConfigModule

The server already uses `@nestjs/config@^4.0.3`. This provides:
- `ConfigService.get('AI_ENABLED')` for runtime access
- TypeScript support via generic typing
- `.env` file support out of the box

### Frontend: Vite with Env Variables

Vite exposes env vars prefixed with `VITE_` to client-side code:
- Create `VITE_AI_ENABLED=true/false` in `.env`
- Access via `import.meta.env.VITE_AI_ENABLED`
- Inlined at build time (not runtime)

### Shared: TypeScript

No new packages needed. Define a simple type:

```typescript
// client/src/types/featureFlags.ts
export interface FeatureFlags {
  aiEnabled: boolean;
}

// Helper for type-safe access
export const isAiEnabled = (): boolean => {
  return import.meta.env.VITE_AI_ENABLED === 'true';
};
```

---

## Implementation Pattern

### Server-Side (NestJS)

```typescript
// server/src/config/featureFlags.config.ts
import { ConfigService } from '@nestjs/config';

export const getFeatureFlags = (configService: ConfigService) => ({
  aiEnabled: configService.get<string>('AI_ENABLED') === 'true',
});
```

```typescript
// server/src/common/guards/ai-feature.guard.ts
import { Injectable, CanActivate, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AiFeatureGuard implements CanActivate {
  constructor(private configService: ConfigService) {}

  canActivate() {
    const aiEnabled = this.configService.get<string>('AI_ENABLED') === 'true';
    if (!aiEnabled) {
      throw new BadRequestException('AI features are currently disabled');
    }
    return true;
  }
}
```

### Client-Side (React + Redux)

```typescript
// client/src/store/features/uiSlice.ts
import { createSlice } from '@reduxjs/toolkit';

interface UiState {
  aiEnabled: boolean;
}

const initialState: UiState = {
  aiEnabled: import.meta.env.VITE_AI_ENABLED === 'true',
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // No reducers needed - value is static from env
  },
});

export const selectAiEnabled = (state: { ui: UiState }) => state.ui.aiEnabled;
```

```typescript
// client/src/components/BulletItem.tsx (example usage)
import { selectAiEnabled } from '../store/features/uiSlice';

const BulletItem = ({ bullet, onRewrite }) => {
  const aiEnabled = useSelector(selectAiEnabled);

  return (
    <div>
      <span>{bullet.text}</span>
      {aiEnabled && (
        <button onClick={onRewrite}>AI Rewrite</button>
      )}
    </div>
  );
};
```

---

## Required Changes

### 1. Environment Files

**Server (`.env`):**
```bash
AI_ENABLED=true
```

**Client (`.env`):**
```bash
VITE_AI_ENABLED=true
```

**Production:** Set both to `false` to disable AI features.

### 2. New Files

| File | Purpose |
|------|---------|
| `client/src/types/featureFlags.ts` | Shared type definitions |
| `client/src/store/features/uiSlice.ts` | Redux state for flag (optional) |
| `server/src/config/featureFlags.config.ts` | Server-side flag accessor |
| `server/src/common/guards/ai-feature.guard.ts` | Guard for AI endpoints |

### 3. Existing Files to Modify

| File | Change |
|------|--------|
| AI-related API controllers | Add `AiFeatureGuard` |
| AI-related React components | Add conditional rendering |

---

## Alternative Approaches Considered

| Approach | Why Not |
|----------|---------|
| **LaunchDarkly / Split** | Overkill for single boolean; requires external account |
| **Unleash (self-hosted)** | Requires separate service; overkill |
| **Redis-backed flags** | Runtime changes not needed; adds infrastructure |
| **Database flags** | Over-engineered; env var suffices |

---

## Version Compatibility

| Package | Version | Status |
|---------|---------|--------|
| `@nestjs/config` | ^4.0.3 | Already in use |
| Vite | 7.3.1 | Already in use |
| React | 19.2.0 | Already in use |
| Redux Toolkit | 2.11.2 | Already in use |
| TypeScript | 5.9.3 | Already in use |

---

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| NestJS Config | HIGH | Already in use (`@nestjs/config@^4.0.3`) |
| Vite Env Vars | HIGH | Standard Vite behavior |
| React conditional rendering | HIGH | Standard React pattern |
| TypeScript types | HIGH | Native types, no external deps |

---

## Sources

- NestJS ConfigModule: https://docs.nestjs.com/techniques/configuration
- Vite Environment Variables: https://vite.dev/guide/env-and-mode
- Redux Toolkit: https://redux-toolkit.js.org/

---

*Stack research for: Feature flags and conditional UI rendering for AI toggle*
*Researched: 2026-03-14*
