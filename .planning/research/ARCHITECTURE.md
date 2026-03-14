# Architecture Research: AI Feature Flag Integration

**Domain:** Feature flag system for React/Express/Prisma application
**Researched:** 2026-03-14
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Client (React + Vite)                    │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐     │
│  │ BuildResume │  │ BulletForm  │  │ NavigationBar   │     │
│  │ Workflow    │  │ /Library    │  │ (future)       │     │
│  └──────┬──────┘  └──────┬──────┘  └────────┬────────┘     │
│         │                │                   │               │
│         └────────────────┼───────────────────┘               │
│                          ↓                                    │
│              ┌───────────────────────┐                       │
│              │  Feature Flag Hook    │                       │
│              │  useFeatureFlag('ai') │                       │
│              └───────────┬───────────┘                       │
├──────────────────────────┼───────────────────────────────────┤
│                          ↓                                    │
│              ┌───────────────────────┐                       │
│              │  resumeAi Service    │                       │
│              │  (rewriteBullet)     │                       │
│              └───────────┬───────────┘                       │
└──────────────────────────┼───────────────────────────────────┘
                           │
                           ▼ (HTTP POST /resumes/ai/bullet-rewrite)
┌──────────────────────────────────────────────────────────────┐
│                    Server (NestJS + Express)                 │
├──────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────────────────────┐   │
│  │  ResumeAi       │  │  Feature Flag Guard             │   │
│  │  Controller    │  │  (AI_ENABLED check)             │   │
│  └────────┬────────┘  └────────────┬────────────────────┘   │
│           ↓                        ↓                         │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  ResumeAiService → OllamaResumeWriterService        │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Implementation |
|-----------|----------------|----------------|
| `BuildResumeWorkflow` | Renders AI rewrite button, opens dialog | Passes `onAiRewrite` prop to children |
| `AiRewriteDialog` | UI for AI rewrite flow | Already exists, needs flag wrapper |
| `resumeAi.ts` (client) | API calls to server | Calls `/resumes/ai/bullet-rewrite` |
| `ResumeAiController` | HTTP endpoint | NestJS controller, guards applied |
| `ResumeAiService` | Business logic | Orchestrates rewrite flow |
| Feature Flag Hook | Exposes flag state | React context or custom hook |

## Recommended Project Structure

```
server/src/
├── config/
│   └── feature-flags.ts        # Centralized feature flag config
├── common/
│   └── guards/
│       └── ai-enabled.guard.ts # NestJS guard for AI endpoints
├── resumes/
│   ├── resume-ai.controller.ts # Already exists
│   └── resume-ai.service.ts   # Already exists

client/src/
├── hooks/
│   └── useFeatureFlag.ts       # Feature flag hook
├── context/
│   └── FeatureFlagContext.tsx  # React context provider
├── features/
│   └── flags/
│       └── index.ts            # Flag configuration
└── components/
    └── AiFlagWrapper.tsx       # Conditional render component
```

### Structure Rationale

- **`server/src/config/feature-flags.ts`:** Single source of truth for feature flag values, uses `ConfigService` from NestJS
- **`server/src/common/guards/ai-enabled.guard.ts`:** Guard pattern in NestJS for protecting routes, reusable across controllers
- **`client/src/hooks/useFeatureFlag.ts`:** React hook pattern for consuming flags anywhere in component tree
- **`client/src/context/FeatureFlagContext.tsx`:** Provides flag state at app level, avoids prop drilling
- **`client/src/components/AiFlagWrapper.tsx`:** Reusable wrapper component for conditionally rendering AI features

## Architectural Patterns

### Pattern 1: Server-Side Feature Flag Guard

**What:** NestJS Guard that checks environment variable before allowing access to AI endpoints
**When to use:** When you want to block API calls at the gate rather than handle errors downstream
**Trade-offs:** Clear error handling, but requires guard registration per route/module

**Example:**
```typescript
// server/src/common/guards/ai-enabled.guard.ts
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AiEnabledGuard implements CanActivate {
  constructor(private configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const aiEnabled = this.configService.get<string>('AI_ENABLED', 'true').toLowerCase() === 'true';

    if (!aiEnabled) {
      throw new ForbiddenException('AI features are currently disabled');
    }

    return true;
  }
}
```

**Usage in Controller:**
```typescript
// server/src/resumes/resume-ai.controller.ts
@Controller('resumes/ai')
@UseGuards(JwtAuthGuard, AiEnabledGuard)  // Add guard here
export class ResumeAiController {
  // ... endpoints
}
```

### Pattern 2: Client-Side Feature Flag Hook

**What:** React hook that reads environment variable and provides boolean flag state
**When to use:** When UI components need to conditionally render based on feature availability
**Trade-offs:** Simple to implement, but requires Vite env var convention

**Example:**
```typescript
// client/src/hooks/useFeatureFlag.ts
import { useState, useEffect } from 'react';

export function useFeatureFlag(flagName: string): boolean {
  const [enabled, setEnabled] = useState(() => {
    // Initial SSR-safe check
    if (typeof window === 'undefined') return false;
    return import.meta.env[`VITE_${flagName.toUpperCase()}_ENABLED`] === 'true';
  });

  useEffect(() => {
    // Could also fetch from server if flags are dynamic
    const envKey = `VITE_${flagName.toUpperCase()}_ENABLED`;
    const value = import.meta.env[envKey];
    setEnabled(value === 'true');
  }, [flagName]);

  return enabled;
}

// Usage
function AiRewriteButton({ bulletId, text }) {
  const aiEnabled = useFeatureFlag('ai');

  if (!aiEnabled) return null;

  return <Button onClick={() => handleRewrite(bulletId, text)}>AI Rewrite</Button>;
}
```

### Pattern 3: Flag Wrapper Component

**What:** Reusable wrapper component for conditional AI feature rendering
**When to use:** When the same conditional pattern is used in multiple places
**Trade-offs:** DRY, but adds indirection

**Example:**
```typescript
// client/src/components/AiFlagWrapper.tsx
import { ReactNode } from 'react';
import { useFeatureFlag } from '@/hooks/useFeatureFlag';

interface AiFlagWrapperProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function AiFlagWrapper({ children, fallback = null }: AiFlagWrapperProps) {
  const aiEnabled = useFeatureFlag('ai');
  return aiEnabled ? <>{children}</> : <>{fallback}</>;
}

// Usage - wrap any AI feature
function BulletItem({ bullet }) {
  return (
    <Box>
      <Typography>{bullet.text}</Typography>
      <AiFlagWrapper>
        <IconButton onClick={() => handleAiRewrite(bullet.id)}>
          <AutoFixHigh />
        </IconButton>
      </AiFlagWrapper>
    </Box>
  );
}
```

## Data Flow

### AI Rewrite Request Flow

```
[User clicks AI Rewrite button]
    ↓
[AiFlagWrapper checks VITE_AI_ENABLED]
    ↓ (if enabled)
[BuildResumeWorkflow opens AiRewriteDialog]
    ↓
[User clicks "Generate Rewrite"]
    ↓
[resumeAi.service: rewriteBullet()]
    ↓ (HTTP POST)
[Server: ResumeAiController]
    ↓
[AiEnabledGuard checks AI_ENABLED env var]
    ↓ (if enabled)
[ResumeAiService → OllamaResumeWriterService]
    ↓
[Response returned to client]
```

### Feature Flag Check Points

| Check Point | Location | Action if Disabled |
|-------------|----------|-------------------|
| UI Button | Client: AiFlagWrapper | Don't render button |
| API Call | Client: resumeAi service | Could skip call or show disabled state |
| Endpoint | Server: AiEnabledGuard | Return 403 Forbidden |
| Service | Server: ResumeAiService | Early return with disabled message |

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-1k users | Simple env var check sufficient |
| 1k-100k users | Consider adding server-side flag endpoint for dynamic toggling |
| 100k+ users | Consider feature flag service (LaunchDarkly, Unleash) for granular control |

### Scaling Priorities

1. **First consideration:** Adding a health/status endpoint that returns enabled flags so client doesn't need hardcoded env var mapping
2. **Second consideration:** Adding flag values to user config in database for per-user overrides (future)

## Anti-Patterns

### Anti-Pattern 1: Checking Flag in Every Component

**What people do:** Adding `if (!aiEnabled) return null` in every component that has AI features
**Why it's wrong:** Duplication, easy to miss spots, inconsistent behavior
**Do this instead:** Use a wrapper component or HOC that centralizes the check

### Anti-Pattern 2: Only Client-Side Flag

**What people do:** Only checking flag in React components, leaving API fully accessible
**Why it's wrong:** Power users can still call API directly, potential unexpected behavior
**Do this instead:** Always implement both client AND server-side checks

### Anti-Pattern 3: Hardcoding Flag Values

**What people do:** Checking for specific string values like `'true'` or `'1'` directly in code
**Why it's wrong:** Inconsistent comparisons, hard to change later
**Do this instead:** Centralize flag reading in a config module/hook with consistent comparison

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Ollama (AI) | Already integrated via `OllamaResumeWriterService` | Only called when AI enabled |
| Environment | Vite (client) + NestJS ConfigService (server) | Two sources needed |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Client → Server | HTTP POST /resumes/ai/bullet-rewrite | Guard on server validates flag |
| React Components | Flag via useFeatureFlag hook | Propagates from import.meta.env |

## Environment Variable Structure

### Server (.env)

```bash
# AI Feature Flag
AI_ENABLED=true  # or false to disable
```

### Client (.env)

```bash
# AI Feature Flag (Vite requires VITE_ prefix)
VITE_AI_ENABLED=true
```

### Server → Client Flag Sync (Optional Enhancement)

For future flexibility, consider adding an endpoint:

```typescript
// server/src/config/config.controller.ts
@Get('flags')
getFlags(): { aiEnabled: boolean } {
  return {
    aiEnabled: this.configService.get('AI_ENABLED', 'true') === 'true',
  };
}
```

Then client can fetch flags at startup instead of relying solely on build-time env vars.

## Implementation Order

1. **Server Guard:** Add `AiEnabledGuard` to protect endpoints (blocks API access)
2. **Server Env Var:** Add `AI_ENABLED` to server `.env`
3. **Client Hook:** Create `useFeatureFlag` hook
4. **Client Env Var:** Add `VITE_AI_ENABLED` to client `.env`
5. **UI Updates:** Wrap AI components with flag check
6. **Verification:** Test both enabled and disabled states

## Key Integration Points Summary

Based on codebase analysis:

| Location | Current State | Change Required |
|----------|---------------|-----------------|
| `server/src/resumes/resume-ai.controller.ts` | Has `@UseGuards(JwtAuthGuard)` | Add `AiEnabledGuard` |
| `server/src/app.module.ts` | Has `ConfigModule.forRoot({ isGlobal: true })` | No change - config is global |
| `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx` | Has `AiRewriteDialog` import, `handleOpenAiRewrite` function | Wrap with flag check |
| `client/.env` | Has `VITE_API_URL` | Add `VITE_AI_ENABLED=true` |
| `server/.env` | Has `DATABASE_URL`, `JWT_SECRET` | Add `AI_ENABLED=true` |

## Sources

- NestJS Guards: https://docs.nestjs.com/guards
- Vite Environment Variables: https://vite.dev/guide/env-and-mode
- NestJS Config: https://docs.nestjs.com/techniques/configuration
- React Feature Flag Patterns: https://flagsmith.com/blog/react-feature-flags/
- Existing codebase: `server/src/main.ts`, `server/src/app.module.ts`, `client/src/App.tsx`, `client/src/services/resumeAi.ts`

---
*Architecture research for: AI Feature Flag Integration*
*Researched: 2026-03-14*
