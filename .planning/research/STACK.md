# Stack Research: E2E Testing with Playwright

**Domain:** End-to-End Testing for Web Applications
**Researched:** 2026-03-16
**Confidence:** HIGH

## Executive Summary

Resume Hub already has Playwright installed (`@playwright/test@^1.57.0`) but is configured only for visual regression testing. For E2E testing, the project needs:

1. **Separate E2E test configuration** - to avoid conflicts with visual tests
2. **webServer setup** - to start both client and server before tests run
3. **Test fixtures** - for authentication and database setup
4. **CI integration scripts** - for automated test execution

The existing Playwright installation is sufficient; no new packages are required.

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| `@playwright/test` | ^1.58.2 | Test runner and assertion library | Already installed in project; supports E2E workflows natively |
| Chromium (browser) | pre-installed | Target browser for E2E tests | Already cached in `~/Library/Cache/ms-playwright/` |
| Vite dev server | ^7.3.1 (existing) | Serves client for E2E tests | Already in project dependencies |
| NestJS server | ^11.1.14 (existing) | Backend API for E2E tests | Already in server dependencies |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@playwright/test` | ^1.58.2 | Core E2E testing | Required - update from current ^1.57.0 |
| `dotenv` | ^16.4.0 | Environment variable loading | When tests need .env configuration |
| `sqlite3` | (existing via Prisma) | Test database | Already available via Prisma |

### Configuration Files

| File | Purpose | Notes |
|------|---------|-------|
| `playwright.e2e.config.ts` | Dedicated E2E test configuration | Separate from visual config |
| `tests/e2e/` | E2E test directory | Create alongside existing `tests/visual/` |
| `tests/e2e/fixtures/` | Test fixtures | For auth, database setup |
| `playwright.auth.ts` | Authentication utilities | Shared auth logic for E2E tests |

## Installation

### Option 1: Upgrade Existing Installation (Recommended)

```bash
# Upgrade Playwright to latest version
cd client
npm install -D @playwright/test@^1.58.2
```

### Option 2: Create E2E Configuration

```bash
# No new packages needed - existing installation is sufficient
# Just create configuration files

# Create E2E test directory
mkdir -p client/tests/e2e

# Create playwright.e2e.config.ts
```

### E2E Configuration Example

```typescript
// client/playwright.e2e.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['list'],
  ],
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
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
      url: 'http://127.0.0.1:3000/api',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: 'npm run client',
      url: 'http://127.0.0.1:5173',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
```

### Package.json Scripts

```json
{
  "scripts": {
    "test:e2e": "playwright test -c playwright.e2e.config.ts",
    "test:e2e:ui": "playwright test -c playwright.e2e.config.ts --ui",
    "test:e2e:headed": "playwright test -c playwright.e2e.config.ts --headed"
  }
}
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Playwright | Cypress | If team prefers Cypress's API style; but Playwright has better parallelization and debugging |
| Playwright | Selenium | Avoid - older architecture, slower execution |
| Single webServer array | Sequential start scripts | Not needed - Playwright handles parallel server startup |
| Custom auth fixtures | Third-party auth libraries | Not needed - Playwright's built-in storageState is sufficient |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Same config for visual + E2E | Different test patterns, baseURLs, and webServer configs | Separate `playwright.e2e.config.ts` |
| Test database pointing to production | Data corruption risk | Use Prisma with test database URL |
| Hardcoded credentials in tests | Security risk | Use environment variables or fixtures |
| `test.only` in committed code | Breaks CI pipelines | Remove before commit; use `grep` to check |

## Integration Points

### With Existing Visual Testing

The existing visual config (`playwright.visual.config.ts`) and new E2E config should coexist:

```
client/
  playwright.config.ts        # Points to visual config (existing)
  playwright.visual.config.ts # Visual tests only (existing)
  playwright.e2e.config.ts   # NEW: E2E tests only
  tests/
    visual/                  # Existing visual tests
      phase30-*.spec.ts
    e2e/                     # NEW: E2E tests
      login.spec.ts
      create-resume.spec.ts
      export-pdf.spec.ts
```

### With Existing Vitest Unit Tests

| Concern | E2E Approach | Integration |
|---------|---------------|-------------|
| Database | Use Prisma with test database | Set `DATABASE_URL` to test DB in webServer config |
| API mocking | Use Playwright's `request` fixture | Pre-create test data via API calls |
| Auth | Use `storageState` fixture | Login once, share state across tests |
| Environment | Use `.env.test` file | Load via `dotenv` in config |

### CI Integration

```yaml
# .github/workflows/e2e.yml
name: E2E Tests

on: [pull_request]

jobs:
  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: cd client && npm ci
      - run: cd server && npm ci
      - run: cd client && npx playwright install --with-deps
      - run: cd client && npm run test:e2e
        env:
          CI: true
          DATABASE_URL: postgresql://...
```

## Version Compatibility

| Package | Current | Latest | Recommendation |
|---------|---------|--------|----------------|
| `@playwright/test` | ^1.57.0 | 1.58.2 | Upgrade to ^1.58.2 for latest fixes |
| Chromium | cached | latest | Already installed; no action needed |
| Vite | ^7.3.1 | ^7.3.x | Already compatible |
| Node.js | ^20.x | 20.x+ | Ensure CI uses Node 20+ |

## Sources

- [Playwright Test Configuration](https://playwright.dev/docs/test-configuration) — webServer, testDir, baseURL options
- [Playwright Authentication](https://playwright.dev/docs/auth) — storageState, cookie persistence
- [Playwright API Testing](https://playwright.dev/docs/api-testing) — request context, API/UI coordination
- [Playwright Fixtures](https://playwright.dev/docs/test-fixtures) — test.extend(), hooks
- npm registry — verified @playwright/test@1.58.2 is latest stable

---

*Stack research for: E2E Testing with Playwright*
*Researched: 2026-03-16*
