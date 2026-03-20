# Phase 100: Authentication Tests - Research

**Researched:** 2026-03-17
**Domain:** Playwright E2E Authentication Testing
**Confidence:** HIGH

## Summary

This phase creates end-to-end tests for authentication flows in Resume Hub. Building on Phase 99's test infrastructure, Phase 100 will verify registration, login, logout, and error handling through the browser. The project uses React with MUI forms, NestJS backend, and Playwright for E2E testing.

**Primary recommendation:** Create authentication test spec at `client/tests/e2e/auth.spec.ts` using the existing auth and database fixtures from Phase 99, with test cases covering all 5 AUTH requirements.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| AUTH-01 | User can register with email and password | LoginForm and RegisterForm components use react-hook-form with Zod validation |
| AUTH-02 | User receives confirmation after successful registration | RegisterForm dispatches success snackbar "Registration successful!" |
| AUTH-03 | User can login with valid credentials | LoginForm navigates to /dashboard or /onboarding after successful login |
| AUTH-04 | User sees error message with invalid credentials | Both forms show error snackbar on failed authentication |
| AUTH-05 | User can logout and session is terminated | NavigationBar logout button dispatches logout action, redirects to /login |

## Standard Stack

### Core (from Phase 99)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @playwright/test | ^1.57.0 | E2E testing framework | Already installed |
| playwright.e2e.config.ts | N/A | E2E config with dual webServer | Created in Phase 99 |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| auth.fixture.ts | N/A | createAuthState helper | Tests needing authentication |
| database.fixture.ts | N/A | cleanDatabase with TEST_DATABASE_URL | Tests needing database isolation |

## Architecture Patterns

### Recommended Project Structure
```
client/tests/e2e/
├── fixtures/
│   ├── auth.fixture.ts       # Existing from Phase 99
│   └── database.fixture.ts   # Existing from Phase 99
├── auth.spec.ts              # NEW: Authentication tests
└── (other e2e tests)
```

### Pattern 1: Authentication Test Spec
**What:** Playwright test spec covering registration, login, logout, and error flows
**When to use:** Verifying AUTH-01 through AUTH-05 requirements
**Example:**
```typescript
// client/tests/e2e/auth.spec.ts
import { test, expect } from './fixtures/auth.fixture';
import { test as databaseTest } from './fixtures/database.fixture';

// Extend with database cleanup
const { test: authTest, expect: authExpect } = databaseTest as typeof test & { expect: typeof expect };

authTest.describe('Authentication', () => {
  // AUTH-01: User can register with email and password
  authTest('should register a new user', async ({ page }) => {
    await page.goto('/register');

    // Fill registration form
    await page.fill('input[name="email"]', 'test+newuser@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.fill('input[name="confirmPassword"]', 'password123');

    // Submit form
    await page.click('button[type="submit"]');

    // Should navigate to onboarding or dashboard
    await page.waitForURL('/onboarding', { timeout: 10000 });
  });

  // AUTH-02: User receives confirmation after successful registration
  authTest('should show success message after registration', async ({ page }) => {
    await page.goto('/register');

    await page.fill('input[name="email"]', 'test+confirm@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.fill('input[name="confirmPassword"]', 'password123');
    await page.click('button[type="submit"]');

    // Check for success snackbar
    await expect(page.locator('.MuiSnackbar-root')).toContainText('Registration successful!');
  });

  // AUTH-03: User can login with valid credentials
  authTest('should login with valid credentials', async ({ page, createAuthState }) => {
    // First register a user (would use database fixture to create user)
    await createAuthState(page, { email: 'test+login@example.com', password: 'password123' });

    // Should be on dashboard
    await expect(page).toHaveURL('/dashboard');
  });

  // AUTH-04: User sees error message with invalid credentials
  authTest('should show error with invalid credentials', async ({ page }) => {
    await page.goto('/login');

    await page.fill('input[name="email"]', 'invalid@example.com');
    await page.fill('input[name="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');

    // Should show error snackbar
    await expect(page.locator('.MuiSnackbar-root')).toContainText('Login failed');
  });

  // AUTH-05: User can logout and session is terminated
  authTest('should logout and redirect to login', async ({ page, createAuthState }) => {
    // Login first
    await createAuthState(page, { email: 'test+logout@example.com', password: 'password123' });
    await expect(page).toHaveURL('/dashboard');

    // Click logout button in navigation
    await page.click('button:has-text("Logout")');

    // Should redirect to login page
    await expect(page).toHaveURL('/login');

    // Try to access protected route - should redirect back to login
    await page.goto('/dashboard');
    await expect(page).toHaveURL('/login');
  });
});
```

### Pattern 2: Using Auth and Database Fixtures Together
**What:** Combine auth fixtures for login with database fixtures for test isolation
**When to use:** Tests that need both authenticated state and database cleanup
**Example:**
```typescript
// Extend base test with both fixtures
import { test as base, expect } from '@playwright/test';
import { test as authTest } from './fixtures/auth.fixture';
import { test as dbTest } from './fixtures/database.fixture';

// Combine fixtures
const test = base.extend({
  // Auth fixtures
  ...authTest.extend({}).options,
  // Database fixtures
  ...dbTest.extend({}).options,
});
```

### Pattern 3: Persistent Auth State Across Sessions (AUTH-05 verification)
**What:** Verify that auth state persists in new browser contexts
**When to use:** Testing session persistence requirement
**Example:**
```typescript
authTest('should persist auth state across browser sessions', async ({ browser }) => {
  // Create first context and login
  const context1 = await browser.newContext();
  const page1 = await context1.newPage();
  await page1.goto('/login');
  await page1.fill('input[name="email"]', 'test+persist@example.com');
  await page1.fill('input[name="password"]', 'password123');
  await page1.click('button[type="submit"]');
  await page1.waitForURL('/dashboard');

  // Save storage state
  await context1.storageState({ path: '.auth/persist.json' });
  await context1.close();

  // Create new context with saved state
  const context2 = await browser.newContext({
    storageState: '.auth/persist.json',
  });
  const page2 = await context2.newPage();

  // Should be logged in without needing to authenticate
  await page2.goto('/dashboard');
  await expect(page2).toHaveURL('/dashboard');
  await context2.close();
});
```

## Common Pitfalls

### Pitfall 1: Snackbar Timing Issues
**What goes wrong:** Tests check for snackbar text before it appears
**Why it happens:** Snackbar animation and state update are async
**How to avoid:** Use `waitForSelector` or `toContainText` with timeout, or wait for snackbar to be visible
**Warning signs:** Tests fail with "could not find text" but user sees snackbar

### Pitfall 2: Onboarding vs Dashboard Redirect
**What goes wrong:** Tests assume redirect to /dashboard but user may go to /onboarding
**Why it happens:** Login and register forms check `getOnboardingCompleted()` and redirect conditionally
**How to accept:** Use wildcard URL matching (`/dashboard|/onboarding`) or skip onboarding in test setup
**Warning signs:** Tests fail with URL mismatch after successful auth

### Pitfall 3: Test Data Conflicts
**What goes wrong:** Multiple tests use same email, causing "user already exists" errors
**Why it happens:** Tests don't use unique identifiers
**How to avoid:** Use unique emails per test (e.g., `test+${Date.now()}@example.com`) with database cleanup
**Warning signs:** Registration tests fail with "email already exists"

### Pitfall 4: NavigationBar Not Visible on Login/Register Pages
**What goes wrong:** Can't find logout button because login/register use PublicLayout
**Why it happens:** NavigationBar only renders when authenticated (lines 39-42 in NavigationBar.tsx)
**How to avoid:** Login first, then test logout - NavigationBar only visible when authenticated
**Warning signs:** "Could not find button with text Logout" on unauthenticated pages

### Pitfall 5: StorageState Path Not Absolute
**What goes wrong:** Storage state file not found when running from different directory
**Why it happens:** Relative paths resolve from current working directory, not test file location
**How to avoid:** Use `path.join(__dirname, '.auth/user.json')` for fixtures, or absolute paths for tests

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Auth state creation | Manual API calls + cookies | createAuthState fixture | Handles form submission, redirects, error states |
| Test isolation | Manual database cleanup | database.fixture.ts cleanDatabase | Worker-scoped PrismaClient, automatic before/after cleanup |
| URL assertions | String matching | toHaveURL with timeout | Built-in waitForNavigation, handles redirects |

## Code Examples

### Test File Structure
```typescript
// client/tests/e2e/auth.spec.ts
import { test, expect } from '@playwright/test';

/**
 * Authentication E2E Tests
 *
 * Tests cover:
 * - AUTH-01: Registration flow
 * - AUTH-02: Registration success confirmation
 * - AUTH-03: Login with valid credentials
 * - AUTH-04: Login error handling
 * - AUTH-05: Logout and session termination
 */

test.describe('Authentication', () => {
  // Test cases...
});
```

### Using Fixtures
```typescript
// Import from existing fixtures
import { test as authTest, expect } from './fixtures/auth.fixture';
import { test as dbTest } from './fixtures/database.fixture';

// Combine - tests get both auth helpers and database cleanup
const test = dbTest.extend(authTest({} as any));
```

## Open Questions

1. **Should tests handle onboarding flow?**
   - What we know: New users redirect to /onboarding after registration
   - What's unclear: Whether to complete onboarding in tests or just verify redirect
   - Recommendation: Verify redirect to /onboarding exists, don't complete full onboarding in auth tests

2. **How to create user before login test?**
   - What we know: Tests can use createAuthState which handles registration
   - What's unclear: Should tests register first, or use API/database directly?
   - Recommendation: Use createAuthState helper which handles full registration flow

3. **Should session persistence test create separate context?**
   - What we know: AUTH-05 requires verifying session terminates, but persistence is separate
   - What's unclear: Whether persistence is part of AUTH-05 or separate requirement
   - Recommendation: Test logout session termination first; persistence is implied by auth state working

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Playwright @1.57.0 |
| Config file | `playwright.e2e.config.ts` (from Phase 99) |
| Quick run command | `npm run test:e2e -- --grep "Authentication"` |
| Full suite command | `npm run test:e2e` |
| UI mode | `npm run test:e2e:ui` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|--------------|
| AUTH-01 | User can register with email and password | E2E | `npm run test:e2e -- --grep "register"` | TBD - creates file |
| AUTH-02 | User receives confirmation after registration | E2E | `npm run test:e2e -- --grep "Registration successful"` | TBD - creates file |
| AUTH-03 | User can login with valid credentials | E2E | `npm run test:e2e -- --grep "login with valid"` | TBD - creates file |
| AUTH-04 | User sees error with invalid credentials | E2E | `npm run test:e2e -- --grep "invalid credentials"` | TBD - creates file |
| AUTH-05 | User can logout and session terminates | E2E | `npm run test:e2e -- --grep "logout"` | TBD - creates file |

### Sampling Rate
- **Per task commit:** `npm run test:e2e -- --grep "Authentication"`
- **Per wave merge:** Full `npm run test:e2e`
- **Phase gate:** All 5 auth tests pass

### Wave 0 Gaps
- [ ] `client/tests/e2e/auth.spec.ts` - Covers AUTH-01 through AUTH-05
- [ ] `client/tests/e2e/fixtures/auth.fixture.ts` - Already exists from Phase 99
- [ ] `client/tests/e2e/fixtures/database.fixture.ts` - Already exists from Phase 99

## Sources

### Primary (HIGH confidence)
- [Playwright Test](https://playwright.dev/docs/test-api/class-test) - test, expect API
- [Playwright Fixtures](https://playwright.dev/docs/test-fixtures) - Extending test with fixtures
- Existing fixtures: `client/tests/e2e/fixtures/auth.fixture.ts`, `client/tests/e2e/fixtures/database.fixture.ts`
- Existing config: `playwright.e2e.config.ts`

### Secondary (MEDIUM confidence)
- Auth components: `client/src/features/auth/components/LoginForm.tsx`, `RegisterForm.tsx`
- Navigation: `client/src/components/navigation/NavigationBar.tsx` (logout handling)
- Routes: `client/src/routes.tsx`

### Tertiary (LOW confidence)
- None required - existing code provides all needed selectors and behaviors

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Phase 99 established infrastructure, confirmed working
- Architecture: HIGH - Test spec pattern well-established in Playwright
- Pitfalls: MEDIUM - Based on common Playwright testing patterns, verified against existing code

**Research date:** 2026-03-17
**Valid until:** 2026-04-17 (30 days - stable technology)
