# Architecture: E2E Testing with Playwright

**Domain:** End-to-End Testing Integration
**Researched:** 2026-03-16
**Confidence:** HIGH

## Executive Summary

Playwright E2E testing integrates with this React + Express/NestJS monorepo by running the full application stack (client + server) and testing through the browser. The client already has Playwright installed (`@playwright/test` v1.57.0) with a visual testing configuration. For E2E testing, the key changes needed are:

1. **New Playwright config** for E2E (separate from visual tests)
2. **webServer configuration** to run both backend and frontend
3. **Test database setup** with isolated test environment
4. **Auth state management** via storageState
5. **CI pipeline updates** to run E2E tests

**Key finding:** The existing `playwright.visual.config.ts` runs only the Vite preview server. E2E tests require both NestJS server (port 3000) and Vite dev server running simultaneously.

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      Playwright Test Runner                  │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌──────────────────┐                  │
│  │   Test Files     │  │   Test Utils    │                  │
│  │  (e2e/*.spec.ts) │  │ (auth, fixtures) │                  │
│  └────────┬─────────┘  └────────┬─────────┘                  │
│           │                     │                             │
│           └──────────┬──────────┘                             │
│                      │                                        │
├──────────────────────┼────────────────────────────────────────┤
│              Playwright Config                               │
│  - webServer (backend + frontend)                           │
│  - baseURL: http://127.0.0.1:5173                           │
│  - databaseURL (test database)                              │
├─────────────────────────────────────────────────────────────┤
│                    Browser (Chromium)                         │
└─────────────────────────────────────────────────────────────┘
                      │
          ┌───────────┴───────────┐
          │                       │
          v                       v
┌─────────────────────┐   ┌─────────────────────┐
│   Vite Dev Server  │   │  NestJS Server     │
│   (port 5173)      │   │  (port 3000)       │
│   React Frontend   │   │  Express API       │
└─────────────────────┘   └─────────────────────┘
                                  │
                                  v
                         ┌─────────────────────┐
                         │  Test Database      │
                         │  (PostgreSQL)       │
                         └─────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | Implementation |
|-----------|----------------|----------------|
| **Playwright Config** | Test runner settings, webServer startup, browser options | `playwright.e2e.config.ts` in client/ |
| **Test Files** | E2E test scenarios in BDD style | `client/tests/e2e/*.spec.ts` |
| **Auth Fixtures** | Login/register helpers, session management | `client/tests/e2e/fixtures/auth.ts` |
| **Database Setup** | Test database creation, seeding, teardown | `client/tests/e2e/setup/database.ts` |
| **CI Pipeline** | Automated test execution on PRs | `.github/workflows/e2e.yml` (new) |

## Recommended Project Structure

```
client/
├── playwright.e2e.config.ts     # NEW: E2E test configuration
├── playwright.visual.config.ts  # Existing: Visual tests
├── tests/
│   ├── e2e/                     # NEW: E2E tests
│   │   ├── login.spec.ts       # Login flow tests
│   │   ├── create-resume.spec.ts
│   │   ├── export-pdf.spec.ts
│   │   ├── fixtures/
│   │   │   ├── auth.ts         # Auth helpers
│   │   │   └── database.ts     # DB helpers
│   │   └── setup/
│   │       ├── global-setup.ts # Before all tests
│   │       └── global-teardown.ts
│   └── visual/                 # Existing: Visual tests
```

### Structure Rationale

- **`playwright.e2e.config.ts`:** Separate config from visual tests to keep concerns distinct
- **`tests/e2e/`:** Co-located with client for shared access to env vars and build tools
- **`fixtures/`:** Reusable test helpers (auth, database) following Playwright conventions
- **`setup/`:** Global setup/teardown for test environment initialization

## Architectural Patterns

### Pattern 1: webServer Configuration

**What:** Configure Playwright to start/stop the application servers automatically
**When to use:** Always for E2E tests - ensures consistent test environment
**Trade-offs:** Slower test startup vs. reliable environment

```typescript
// client/playwright.e2e.config.ts
webServer: [
  {
    command: 'cd ../server && npm run start:dev',
    port: 3000,
    timeout: 120_000,
    reuseExistingServer: !process.env.CI,
  },
  {
    command: 'npm run dev -- --port 5173',
    port: 5173,
    timeout: 120_000,
    reuseExistingServer: !process.env.CI,
  },
],
```

### Pattern 2: Test Database Isolation

**What:** Use separate test database to avoid polluting development data
**When to use:** Required for any tests that modify data
**Trade-offs:** Additional setup complexity vs. test reliability

```typescript
// In global-setup.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.TEST_DATABASE_URL ||
        'postgresql://user:pass@localhost:5432/resume-hub-test',
    },
  },
});

async function globalSetup() {
  // Reset database before tests
  await prisma.$executeRaw`TRUNCATE TABLE "User" CASCADE`;
  await prisma.$executeRaw`TRUNCATE TABLE "Resume" CASCADE`;
  // ... other tables
}
```

### Pattern 3: Auth State Reuse

**What:** Save authenticated browser state to avoid re-login in each test
**When to use:** Any test requiring authenticated user
**Trade-offs:** Stale auth state vs. faster tests

```typescript
// In fixtures/auth.ts
import { test as base } from '@playwright/test';

export const test = base.extend({
  authenticatedPage: async ({ page }, use }) => {
    // Check if we have stored auth
    const storageState = process.env.CI
      ? undefined
      : path.join(__dirname, '../.auth/user.json');

    if (storageState) {
      await page.goto('/');
      await page.addInitScript({ path: storageState });
    } else {
      // Perform login
      await page.goto('/login');
      await page.fill('[name="email"]', 'test@example.com');
      await page.fill('[name="password"]', 'password123');
      await page.click('[type="submit"]');
    }

    await use(page);
  },
});
```

## Data Flow

### Test Execution Flow

```
npm run e2e
    │
    ▼
Playwright reads playwright.e2e.config.ts
    │
    ▼
globalSetup() runs
    │   - Connect to test database
    │   - Reset/truncate tables
    │   - Seed required data
    │
    ▼
webServer starts (server on 3000, client on 5173)
    │
    ▼
Test files execute in parallel
    │   ├── login.spec.ts → /login → API /auth/login
    │   ├── create-resume.spec.ts → /resumes/new → API /resumes
    │   └── export-pdf.spec.ts → /resumes/:id/export → API /resumes/:id/pdf
    │
    ▼
globalTeardown() runs (optional cleanup)
    │
    ▼
webServer stops (in CI) or stays running (local dev)
```

### Auth Flow for Tests

```
Test starts
    │
    ├── Has stored .auth/user.json?
    │   ├── YES → Load cookies/localStorage → Skip login
    │   └── NO → Perform login flow
    │       │
    │       ├── POST /auth/login with credentials
    │       ├── Server sets auth cookie (HttpOnly)
    │       ├── Client stores user in localStorage
    │       └── Save state to .auth/user.json
    │
    ▼
Authenticated - run test assertions
```

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| **PostgreSQL** | Separate test database via TEST_DATABASE_URL env | Must be accessible from CI |
| **Ollama** | AI features disabled via AI_ENABLED=false for tests | Avoids external dependency |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Client (5173) ↔ Server (3000) | HTTP REST API | Tests hit real API, not mocked |
| Test DB ↔ Server | Prisma | Test DB must match schema |

## Build Order

### Phase 1: Configuration (Day 1)

1. Create `playwright.e2e.config.ts` with webServer for both services
2. Add TEST_DATABASE_URL to `.env.example`
3. Create `tests/e2e/` directory structure
4. Add `npm run e2e` script to root `package.json`

### Phase 2: Infrastructure (Day 2)

1. Create `global-setup.ts` for test database reset
2. Set up auth fixtures with reusable login helper
3. Add `.auth/` to `.gitignore`

### Phase 3: Test Implementation (Day 3-4)

1. Write login E2E tests
2. Write create resume E2E tests
3. Write export PDF E2E tests
4. Verify all tests pass locally

### Phase 4: CI Integration (Day 5)

1. Create `.github/workflows/e2e.yml`
2. Add E2E step to existing PR pipeline
3. Configure test database service in GitHub Actions

## Anti-Patterns

### Anti-Pattern 1: Using Same Database as Development

**What:** Running E2E tests against the development database
**Why:** Tests modify data, causing pollution and potential data loss
**Do this instead:** Use TEST_DATABASE_URL with separate test database

### Anti-Pattern 2: Mocking Backend API

**What:** Using MSW or similar to mock API responses in E2E tests
**Why:** Defeats the purpose of E2E - you're not testing the real integration
**Do this instead:** Test against real server, use test database for data isolation

### Anti-Pattern 3: Running Tests Against Preview Build

**What:** Using `npm run preview` (production build) instead of `npm run dev`
**Why:** Misses dev-specific behaviors (HMR, different env vars)
**Do this instead:** Run against dev server for accurate E2E coverage

## CI Pipeline Configuration

### GitHub Actions Workflow

```yaml
name: E2E Tests
on:
  pull_request:

jobs:
  e2e:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
          POSTGRES_DB: resume-hub-test
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Install dependencies
        run: npm ci

      - name: Install client dependencies
        run: cd client && npm ci

      - name: Install server dependencies
        run: cd server && npm ci

      - name: Setup Prisma
        run: |
          cd server
          npx prisma generate
          npx prisma db push --accept-data-loss

      - name: Run E2E tests
        env:
          TEST_DATABASE_URL: postgresql://test:test@localhost:5432/resume-hub-test
          CI: true
        run: npm run e2e

      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: client/playwright-report/
```

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-100 tests | Single worker, sequential feature tests |
| 100-500 tests | Parallel workers (4-8), shard by feature |
| 500+ tests | Multiple shards, focus on critical paths only |

### Scaling Priorities

1. **First optimization:** Parallel test execution (`workers: 4`)
2. **Second optimization:** Auth state reuse (skip login between tests)
3. **Third optimization:** Sharded CI runs for large test suites

## Sources

- [Playwright Test Configuration](https://playwright.dev/docs/test-configuration) - webServer, use options
- [Playwright Authentication](https://playwright.dev/docs/auth) - storageState, auth reuse
- [Playwright CI](https://playwright.dev/docs/ci) - GitHub Actions, workers configuration
- Existing `client/playwright.visual.config.ts` - Current Playwright setup
- Existing `.github/workflows/pr-pipeline.yml` - Current CI pipeline

---
*Architecture research for: E2E Testing with Playwright*
*Researched: 2026-03-16*
