# Phase 99: Test Infrastructure Setup - Research

**Researched:** 2026-03-16
**Domain:** Playwright E2E Testing Infrastructure for Monorepo
**Confidence:** HIGH

## Summary

This phase establishes the E2E testing foundation for Resume Hub using Playwright. The project is a monorepo with separate client (React/Vite) and server (NestJS) applications. Phase 99 requires configuring Playwright with dual webServer support (client + backend), creating reusable authentication and database fixtures, adding npm scripts, and documenting the TEST_DATABASE_URL environment variable.

**Primary recommendation:** Create `playwright.e2e.config.ts` in the root directory using Playwright's array-based webServer configuration to launch both services, with fixtures in a dedicated `tests/e2e` directory.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| E2E-01 | Playwright E2E config file with webServer for client and backend | Playwright supports multiple webServer entries via array configuration |
| E2E-02 | Test fixtures for authentication (storageState helper) | Playwright's storageState captures authenticated session state |
| E2E-03 | Test fixtures for database setup/teardown | Custom fixtures with worker scope can handle DB lifecycle |
| E2E-04 | npm scripts: test:e2e, test:e2e:ui, test:e2e:headed | Standard Playwright CLI options support these modes |
| E2E-05 | TEST_DATABASE_URL documented in .env.example | Standard practice for test isolation |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @playwright/test | ^1.57.0 (existing) | E2E testing framework | Already installed in client |
| TypeScript | ^5.9.3 | Language for config | Matches project TS version |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| concurrently | ^9.1.2 (existing) | Run multiple services | Already available at root |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Separate e2e package | E2E tests in client | Client already has Playwright installed, keep tests co-located |
| cypress | Playwright | Playwright already installed; cypress would add new dependency |

## Architecture Patterns

### Recommended Project Structure
```
resume-hub/
├── playwright.e2e.config.ts    # NEW: Root E2E config
├── .env.example                 # MODIFIED: Add TEST_DATABASE_URL
├── client/
│   ├── tests/
│   │   └── e2e/                 # NEW: E2E tests directory
│   │       ├── fixtures/
│   │       │   ├── auth.fixture.ts
│   │       │   └── database.fixture.ts
│   │       └── *.spec.ts
│   └── playwright.visual.config.ts  # Existing (keep separate)
└── server/
    └── (no changes needed)
```

### Pattern 1: Multiple webServer Configuration
**What:** Configure Playwright to launch both frontend and backend services
**When to use:** Monorepo with separate client/server that must run together
**Example:**
```typescript
// playwright.e2e.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './client/tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  timeout: 30_000,
  use: {
    baseURL: 'http://localhost:5173', // Vite dev server port
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'npm run server',
      url: 'http://localhost:3000',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: 'npm run client',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
```
**Source:** [Playwright API - TestConfig](https://playwright.dev/docs/api/class-testconfig)

### Pattern 2: Authentication Storage State Fixture
**What:** Pre-authenticate user sessions to avoid login in every test
**When to use:** Tests that require authenticated state (most E2E tests)
**Example:**
```typescript
// client/tests/e2e/fixtures/auth.fixture.ts
import { test as base, Page } from '@playwright/test';
import path from 'path';

interface AuthFixtures {
  authenticatedPage: Page;
}

const STORAGE_STATE_PATH = path.join(__dirname, '.auth/user.json');

export const test = base.extend<AuthFixtures>({
  authenticatedPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: STORAGE_STATE_PATH,
    });
    const page = await context.newPage();
    await use(page);
    await context.close();
  },
});

// Helper to create authenticated state (run once before tests)
export async function createAuthState(page: Page, credentials: { email: string; password: string }) {
  await page.goto('http://localhost:5173/login');
  await page.fill('[name="email"]', credentials.email);
  await page.fill('[name="password"]', credentials.password);
  await page.click('button[type="submit"]');
  // Wait for navigation to dashboard
  await page.waitForURL('**/dashboard');
}
```
**Source:** [Playwright Auth](https://playwright.dev/docs/auth)

### Pattern 3: Database Setup/Teardown Fixture
**What:** Clean database state before each test
**When to use:** Tests that create/modify data and need isolation
**Example:**
```typescript
// client/tests/e2e/fixtures/database.fixture.ts
import { test as base } from '@playwright/test';
import { PrismaClient } from '@prisma/client';

interface DatabaseFixtures {
  cleanDatabase: void;
}

const testDatabaseUrl = process.env.TEST_DATABASE_URL;

export const test = base.extend<DatabaseFixtures>({
  cleanDatabase: [
    async ({}, use) => {
      if (!testDatabaseUrl) {
        throw new Error('TEST_DATABASE_URL is required for E2E tests');
      }
      const prisma = new PrismaClient({
        datasources: {
          db: {
            url: testDatabaseUrl,
          },
        },
      });

      // Teardown: clean tables after test
      await use();

      // Clean up test data
      await prisma.user.deleteMany({
        where: { email: { contains: 'test+' } },
      });
      await prisma.$disconnect();
    },
    { scope: 'test' },
  ],
});
```

### Pattern 4: Running Scripts for Both Services
**What:** Use npm scripts to start both client and server
**When to use:** When webServer needs to run commands in project subdirectories

The existing root `package.json` has:
```json
{
  "scripts": {
    "client": "cd client && npm run dev",
    "server": "cd server && npm run start:dev",
    "dev": "concurrently \"npm run client\" \"npm run server\""
  }
}
```

However, for Playwright webServer with separate services, it's better to run them directly:
- Server: `cd server && npm run start:dev` (runs NestJS with watch mode)
- Client: `cd client && npm run dev` (runs Vite dev server)

## Common Pitfalls

### Pitfall 1: webServer Port Conflict
**What goes wrong:** Client and server compete for ports or wrong baseURL
**Why it happens:** Vite defaults to port 5173, NestJS to 3000, but config may not specify
**How to avoid:** Explicitly configure ports in npm scripts and match baseURL in Playwright config
**Warning signs:** Tests fail with "connection refused" or hang waiting for server

### Pitfall 2: Server Not Ready Before Client Starts
**What goes wrong:** Frontend starts but backend API calls fail
**Why it happens:** webServer array doesn't guarantee order; both start simultaneously
**How to avoid:** Configure client webServer to wait for backend URL, or use sequential startup
**Warning signs:** Login tests fail with 500/404 errors on first attempt

### Pitfall 3: Auth State Not Valid
**What goes wrong:** Saved storageState is expired or invalid
**Why it happens:** JWT expires, or user doesn't exist in test database
**How to avoid:** Create fresh auth state before test run, or use test-scoped auth fixture
**Warning signs:** Tests pass locally but fail in CI, or after code deploys

### Pitfall 4: Database Not Isolated
**What goes wrong:** Tests interfere with each other via shared data
**Why it happens:** Tests use same user accounts or don't clean up
**How to avoid:** Use unique identifiers per test (e.g., `test+${uuid}@example.com`), clean after each test
**Warning signs:** Flaky tests that pass/fail randomly

### Pitfall 5: Missing TEST_DATABASE_URL
**What goes wrong:** Tests run against production database or fail
**Why it happens:** Developer forgets to set test database env var
**How to avoid:** Document in .env.example, validate in test fixture startup
**Warning signs:** Tests modify real user data, CI fails

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Test runner | Custom script | Playwright test runner | Built-in parallelization, retries, reporting |
| Browser automation | Puppeteer | Playwright | Already installed, better test integration |
| Auth management | Manual cookie handling | storageState | Built-in, handles all storage types |
| Multiple browsers | Custom matrix | Playwright projects | Native config, better isolation |

**Key insight:** Playwright is already installed in the project (`@playwright/test: ^1.57.0`). Leveraging its built-in features for webServer, storageState, and fixtures is faster and more maintainable than custom solutions.

## Code Examples

### npm Scripts to Add
```json
{
  "scripts": {
    "test:e2e": "playwright test -c playwright.e2e.config.ts",
    "test:e2e:ui": "playwright test -c playwright.e2e.config.ts --ui",
    "test:e2e:headed": "playwright test -c playwright.e2e.config.ts --headed"
  }
}
```

### .env.example Addition
```bash
# Test Database (for E2E tests - MUST be separate from development database)
# Example: postgresql://USER:PASSWORD@HOST:PORT/resume-hub-test?schema=public
TEST_DATABASE_URL=postgresql://user:password@localhost:5432/resume-hub-test?schema=public
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Visual tests only | E2E tests with full stack | v3.14 (current) | Tests now verify user flows, not just rendering |
| Single webServer | Multiple webServer array | Playwright 1.31+ | Can test full stack with frontend + backend |

**Deprecated/outdated:**
- Manual browser testing: Replaced by automated E2E
- Separate Cypress installation: Playwright covers both visual and E2E

## Open Questions

1. **Should E2E tests live in client or root?**
   - What we know: Client has Playwright installed; root has npm scripts for both services
   - What's unclear: Whether to keep tests in `client/tests/e2e` or create `e2e/tests/`
   - Recommendation: Use `client/tests/e2e` to leverage existing Playwright installation and visual test proximity

2. **How to handle database migration for tests?**
   - What we know: Server uses Prisma; TEST_DATABASE_URL should point to clean DB
   - What's unclear: Should tests run `prisma db push` or rely on schema matching?
   - Recommendation: Document that TEST_DATABASE_URL should be a pre-migrated test database; add setup step if needed

3. **Should E2E tests share the visual test config or be separate?**
   - What we know: Visual tests use `playwright.visual.config.ts` with single webServer (Vite only)
   - What's unclear: Whether to extend visual config or create entirely separate
   - Recommendation: Create separate `playwright.e2e.config.ts` since requirements differ significantly (full stack vs visual)

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Playwright @1.57.0 |
| Config file | `playwright.e2e.config.ts` (new) |
| Quick run command | `npm run test:e2e` |
| Full suite command | `npm run test:e2e -- --reporter=html` |
| UI mode | `npm run test:e2e:ui` |
| Headed mode | `npm run test:e2e:headed` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|---------------|
| E2E-01 | playwright.e2e.config.ts with webServer for client+backend | Setup | N/A - config file | TBD - creates file |
| E2E-02 | Auth storageState fixture available | Fixture | N/A - helper file | TBD - creates file |
| E2E-03 | Database setup/teardown fixture | Fixture | N/A - helper file | TBD - creates file |
| E2E-04 | npm scripts work | Integration | `npm run test:e2e` | Validates after add |
| E2E-05 | TEST_DATABASE_URL in .env.example | Documentation | N/A - manual check | TBD - updates file |

### Sampling Rate
- **Per task commit:** Run `npm run test:e2e -- --grep "sanity"` (need to add sanity test)
- **Per wave merge:** Full `npm run test:e2e`
- **Phase gate:** Config file exists, scripts run without error, fixtures are importable

### Wave 0 Gaps
- [ ] `playwright.e2e.config.ts` - E2E-01
- [ ] `client/tests/e2e/fixtures/auth.fixture.ts` - E2E-02
- [ ] `client/tests/e2e/fixtures/database.fixture.ts` - E2E-03
- [ ] npm scripts in `package.json` - E2E-04
- [ ] `.env.example` update with TEST_DATABASE_URL - E2E-05

## Sources

### Primary (HIGH confidence)
- [Playwright Test Configuration](https://playwright.dev/docs/test-configuration) - webServer, reuseExistingServer
- [Playwright TestConfig API](https://playwright.dev/docs/api/class-testconfig) - Multiple webServer array config
- [Playwright Authentication](https://playwright.dev/docs/auth) - storageState pattern
- [Playwright Test Fixtures](https://playwright.dev/docs/test-fixtures) - Custom fixture creation

### Secondary (MEDIUM confidence)
- Existing `client/playwright.visual.config.ts` - Project's current Playwright setup
- Existing root `package.json` - npm scripts for dev

### Tertiary (LOW confidence)
- WebSearch (failed due to API error) - relying on official docs

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Playwright already installed, official docs confirm patterns
- Architecture: HIGH - webServer array pattern documented and fits monorepo
- Pitfalls: MEDIUM - Based on general E2E testing knowledge, not project-specific

**Research date:** 2026-03-16
**Valid until:** 2026-04-16 (30 days - stable technology)
