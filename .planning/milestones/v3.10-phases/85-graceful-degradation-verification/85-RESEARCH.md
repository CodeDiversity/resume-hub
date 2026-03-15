# Phase 85: Graceful Degradation Verification - Research

**Researched:** 2026-03-14
**Domain:** Frontend testing, feature flag verification, graceful degradation
**Confidence:** HIGH

## Summary

Phase 85 requires verifying that all core application features work correctly when AI is disabled. This involves testing that:
1. All non-AI routes render correctly
2. AI-specific UI elements are properly hidden (not just disabled)
3. Core user flows (resume building, job management, applications) remain functional
4. The app fails gracefully without breaking

The project already has:
- Vitest test infrastructure with jsdom
- Feature flag configuration at `client/src/features/feature-flags/config.ts`
- useAiEnabled hook for checking flag state
- AiRouteGuard for protecting AI routes
- Existing tests that mock the feature flag

**Primary recommendation:** Write integration tests that set AI flag to false, then verify core components/pages render without errors and AI UI elements are properly hidden.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| FLAG-11 | App is fully functional when AI is disabled (all core features work) | Test coverage for all non-AI routes and components |
| FLAG-12 | Non-AI resume building and editing flows work unchanged | Integration tests for resume builder without AI |

## Standard Stack

### Testing Framework
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Vitest | Latest | Unit/integration testing | Official Vite testing solution, fast |
| @testing-library/react | Latest | Component testing | Industry standard for React |
| jsdom | (via Vitest) | DOM environment | Simulates browser for React testing |

### Supporting
| Library | Purpose | When to Use |
|---------|---------|-------------|
| vitest-axe | Accessibility testing | For a11y test files |
| @testing-library/user-event | User interactions | For user flow testing |

**Installation:**
```bash
# Dependencies already installed - check client/package.json
npm test -- --run  # Run tests in client directory
```

## Architecture Patterns

### Recommended Project Structure
```
client/src/
├── features/
│   └── feature-flags/
│       ├── config.ts           # Feature flag configuration
│       ├── useFeatureFlag.ts   # Hook for flag access
│       ├── AiFlagWrapper.tsx   # Conditional rendering wrapper
│       ├── AiRouteGuard.tsx    # Route-level protection
│       └── __tests__/          # Feature flag tests
├── pages/
│   └── __tests__/              # Page-level integration tests
└── test/
    └── setup.ts                # Global test setup
```

### Pattern 1: Mocking Feature Flags in Tests
**What:** Set AI flag to false before rendering components
**When to use:** For any test verifying behavior when AI is disabled
**Example:**
```typescript
// Source: client/src/features/feature-flags/useFeatureFlag.test.ts
vi.mock('@/features/feature-flags/config', () => ({
  featureFlags: {
    ai: false,  // Force AI disabled
  },
}));

// Then in tests:
it('hides AI button when disabled', () => {
  vi.mocked(config.featureFlags).ai = false;
  const { container } = render(<SomeComponent />);
  expect(container.querySelector('.ai-button')).not.toBeInTheDocument();
});
```

### Pattern 2: Route Guard Testing
**What:** Verify AiRouteGuard redirects when AI is disabled
**When to use:** For testing protected routes
**Example:**
```typescript
// Source: client/src/features/feature-flags/AiRouteGuard.test.tsx
it('redirects to fallback when AI is disabled', () => {
  vi.mocked(config.featureFlags).ai = false;
  render(
    <MemoryRouter initialEntries={['/jobs/123/analysis']}>
      <Routes>
        <Route path="/jobs/:id/analysis" element={<AiRouteGuard fallbackPath="/jobs"><Page /></AiRouteGuard>} />
        <Route path="/jobs" element={<div data-testid="fallback">Jobs</div>} />
      </Routes>
    </MemoryRouter>
  );
  expect(screen.getByTestId('fallback')).toBeInTheDocument();
});
```

### Pattern 3: Integration Testing Core Flows
**What:** Test complete user flows work without AI
**When to use:** For FLAG-11 and FLAG-12 verification
**Example:**
```typescript
it('allows resume building without AI', () => {
  vi.mocked(config.featureFlags).ai = false;
  render(<BuildResumePage />);
  // Verify page renders without errors
  expect(screen.getByText('Create Resume')).toBeInTheDocument();
  // Verify AI elements are hidden
  expect(screen.queryByText('AI Rewrite')).not.toBeInTheDocument();
});
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Feature flag testing | Custom mock utilities | Existing config mocking pattern | Already established in project |
| Route testing | Custom routing setup | react-router-dom MemoryRouter | Standard for React routing tests |
| DOM testing | Custom DOM utilities | @testing-library/react | Industry standard |

## Common Pitfalls

### Pitfall 1: Mock not resetting between tests
**What goes wrong:** Feature flag state leaks between tests
**Why it happens:** Mock configured at module level persists
**How to avoid:** Use `beforeEach` to reset mocks, or use `vi.mocked()` for dynamic control
**Warning signs:** Tests pass in isolation but fail when run together

### Pitfall 2: Testing implementation instead of behavior
**What goes wrong:** Tests break when refactoring
**Why it happens:** Testing internal state rather than user-visible behavior
**How to avoid:** Test what the user sees - rendered elements, navigation, errors
**Warning signs:** Tests need updates for every small code change

### Pitfall 3: Missing error boundary testing
**What goes wrong:** Component crashes silently when AI is disabled
**Why it happens:** Code assumes AI is always enabled
**How to avoid:** Test that pages render without console errors
**Warning signs:** console.error calls in test output

### Pitfall 4: Not testing both flag states
**What goes wrong:** Code works with AI on but breaks when off (or vice versa)
**Why it happens:** Only testing one scenario
**How to avoid:** Parametrized tests for both enabled/disabled states where applicable

## Code Examples

### Example 1: Testing component renders without AI
```typescript
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as config from '@/features/feature-flags/config';
import WorkHistorySelector from './WorkHistorySelector';

vi.mock('@/features/feature-flags/config');

describe('WorkHistorySelector without AI', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not render AI rewrite button when AI disabled', () => {
    vi.mocked(config.featureFlags).ai = false;
    render(<WorkHistorySelector />);
    expect(screen.queryByRole('button', { name: /rewrite/i })).not.toBeInTheDocument();
  });

  it('renders core editing controls when AI disabled', () => {
    vi.mocked(config.featureFlags).ai = false;
    render(<WorkHistorySelector />);
    expect(screen.getByText('Add Position')).toBeInTheDocument();
  });
});
```

### Example 2: Testing page-level integration
```typescript
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import * as config from '@/features/feature-flags/config';
import BuildResumePage from '@/pages/BuildResumePage';

vi.mock('@/features/feature-flags/config');

describe('BuildResumePage graceful degradation', () => {
  it('renders resume builder without AI errors', () => {
    vi.mocked(config.featureFlags).ai = false;
    render(
      <MemoryRouter>
        <Routes>
          <Route path="/resumes/build" element={<BuildResumePage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText('Create Your Resume')).toBeInTheDocument();
  });
});
```

### Example 3: Testing route guard behavior
```typescript
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { AiRouteGuard } from '@/features/feature-flags/AiRouteGuard';
import * as config from '@/features/feature-flags/config';

vi.mock('@/features/feature-flags/config');

describe('AiRouteGuard', () => {
  it('redirects away from AI route when disabled', async () => {
    vi.mocked(config.featureFlags).ai = false;
    render(
      <MemoryRouter initialEntries={['/jobs/123/analysis']}>
        <Routes>
          <Route
            path="/jobs/:id/analysis"
            element={<AiRouteGuard fallbackPath="/jobs"><div>Analysis</div></AiRouteGuard>}
          />
          <Route path="/jobs" element={<div data-testid="fallback">Jobs</div>} />
        </Routes>
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByTestId('fallback')).toBeInTheDocument();
    });
  });
});
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Manual verification | Automated integration tests | Current phase | Faster regression detection |
| Feature flag as boolean | Feature flag with metadata | Phase 83 | Better debugging, documentation |
| Hide with CSS | Conditional rendering with AiFlagWrapper | Phase 83-84 | No accessible hiding needed |

## Open Questions

1. **Should we test with actual VITE_AI_ENABLED env var?**
   - What we know: Config parses import.meta.env at module load
   - What's unclear: Whether to test the parsing function or mock the result
   - Recommendation: Test the parsing function in config.test.ts, mock the result in integration tests

2. **How comprehensive should the page tests be?**
   - What we know: 6 success criteria in roadmap
   - What's unclear: Unit vs integration vs e2e balance
   - Recommendation: Integration tests for each major page route, verify no console errors

3. **Should we verify server-side 503 responses?**
   - What we know: Backend guard returns 503 for AI endpoints when disabled
   - What's unclear: Whether to test backend in frontend phase
   - Recommendation: Already covered in Phase 82 - focus on frontend verification only

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest |
| Config file | client/vitest.config.ts |
| Quick run command | `npm test -- --run` |
| Full suite command | `npm test -- --run --coverage` |

### Phase Requirements Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|--------------|
| FLAG-11 | Core features work without AI | Integration | `npm test -- --run src/pages/__tests__/BuildResumePage*.test.tsx` | No - create |
| FLAG-11 | Jobs page works without AI | Integration | `npm test -- --run src/pages/__tests__/JobDetailPage.test.tsx` | Yes - enhance |
| FLAG-11 | Dashboard works without AI | Integration | `npm test -- --run src/pages/__tests__/Dashboard*.test.tsx` | No - create |
| FLAG-11 | Applications work without AI | Integration | `npm test -- --run src/features/applications/**/*.test.tsx` | Yes - enhance |
| FLAG-11 | Settings work without AI | Integration | `npm test -- --run src/pages/__tests__/SettingsPage.test.tsx` | Yes - enhance |
| FLAG-11 | Profile works without AI | Integration | `npm test -- --run src/pages/__tests__/ProfilePage.test.tsx` | Yes - enhance |
| FLAG-12 | Resume builder flows work | Integration | `npm test -- --run src/pages/__tests__/BuildResumePage*.test.tsx` | No - create |
| FLAG-12 | AI elements properly hidden | Unit | `npm test -- --run src/features/feature-flags/**/*.test.tsx` | Yes - enhance |

### Sampling Rate
- **Per task commit:** Quick run (`npm test -- --run`)
- **Per wave merge:** Full suite with coverage
- **Phase gate:** All tests green, coverage maintained

### Wave 0 Gaps
- [ ] `client/src/pages/__tests__/BuildResumePage.no-ai.test.tsx` — covers FLAG-11, FLAG-12 resume builder
- [ ] `client/src/pages/__tests__/DashboardGracefulDegradation.test.tsx` — covers FLAG-11 dashboard verification
- [ ] `client/src/features/resumes/components/__tests__/WorkHistorySelector.no-ai.test.tsx` — covers FLAG-11, FLAG-12 work history
- [ ] Existing test files may need enhancements to verify AI properly hidden

## Sources

### Primary (HIGH confidence)
- Vitest official documentation - https://vitest.dev/
- @testing-library/react official docs - https://testing-library.com/docs/react-testing-library/intro/
- Existing project tests at client/src/features/feature-flags/

### Secondary (MEDIUM confidence)
- Project feature flag implementation (Phase 82-84)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Vitest/testing-library are established project standards
- Architecture: HIGH - Following existing project test patterns
- Pitfalls: MEDIUM - Based on general testing best practices adapted to project

**Research date:** 2026-03-14
**Valid until:** 90 days (testing patterns stable)
