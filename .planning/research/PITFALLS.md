# Pitfalls Research

**Domain:** E2E Testing with Playwright (React/Express Application)
**Researched:** 2026-03-16
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Brittle Selectors (CSS/XPath)

**What goes wrong:**
Tests fail when developers refactor CSS classes, change button styles, or modify DOM structure. Tests target implementation details like `.button-icon-123` instead of user-visible behavior.

**Why it happens:**
Developers use browser dev tools to copy selectors, which produce the most direct path to elements. This is fast but fragile — any UI refactor breaks tests.

**How to avoid:**
Use Playwright's built-in locators in priority order:
1. `getByRole` — for buttons, links, form elements (accessibility-aware)
2. `getByLabel` — for form inputs (associates label with input)
3. `getByText` — for static content, headings
4. `getByTestId` — add `data-testid` attributes as fallback

Example:
```typescript
// Bad
await page.locator('button.buttonIcon.episode-actions-later').click();

// Good
await page.getByRole('button', { name: 'Save Resume' }).click();
await page.getByLabel('Email').fill('test@example.com');
```

**Warning signs:**
- Selector contains digits or hashes (`button-123`, `#main-content`)
- Selector depends on CSS classes that could change
- Test fails after any UI change unrelated to tested functionality

**Phase to address:** Phase 1 — Test Setup (define locator strategy upfront)

---

### Pitfall 2: Test Coupling (Shared State Between Tests)

**What goes wrong:**
Tests depend on execution order or share database state. Test B passes only if Test A ran first and left data behind. Parallel test execution fails. Tests fail randomly depending on which order they run.

**Why it happens:**
Creating test data via UI in each test is slow. Developers take shortcuts by creating data once and reusing it, or by skipping cleanup.

**How to avoid:**
- Each test creates its own data (via API or UI)
- Use Playwright's `storageState` for authentication but isolate data per test
- Reset database state between tests or use test-specific accounts
- Enable parallel execution early (`test.describe.configure({ mode: 'parallel' })`)

**Warning signs:**
- Tests fail when run in different order
- `test.afterEach` cleanup doesn't help
- Using `test.skip` to hide flaky tests
- Test output shows "duplicate key" database errors

**Phase to address:** Phase 1 — Test Setup (architect for isolation from start)

---

### Pitfall 3: Authentication State Expiration

**What goes wrong:**
Tests pass for days/weeks, then suddenly fail. Authentication cookies expire, session tokens become invalid, or stored auth state becomes stale. Debugging reveals "not logged in" errors.

**Why it happens:**
Tests reuse stored authentication state (`playwright/.auth/user.json`) created once during setup. This state has a lifetime, but the expiration isn't tracked.

**How to avoid:**
- Use `globalSetup` to handle auth with fresh sessions
- Store auth state with clear expiration markers
- Include auth refresh in setup or use `storageState` with checks
- Add CI pipeline health checks that detect auth issues early

```typescript
// global-setup.ts
import { chromium } from '@playwright/test';

export async function globalSetup() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/login');
  await page.fill('[name="email"]', 'test@example.com');
  await page.fill('[name="password"]', 'password');
  await page.click('button[type="submit"]');
  await page.context().storageState({ path: 'playwright/.auth/user.json' });
  await browser.close();
}
```

**Warning signs:**
- Tests pass locally but fail on CI
- Auth-related tests fail after a weekend
- Setup project needs to run manually to "fix" tests

**Phase to address:** Phase 1 — Test Setup (build robust auth handling upfront)

---

### Pitfall 4: No Waiting for Async State (React Hydration/Rendering)

**What goes wrong:**
Tests check for elements immediately after clicking, but React hasn't updated the DOM yet. Tests report "element not found" or "assertion failed" intermittently. Tests pass locally but fail on slower CI runners.

**Why it happens:**
React is a single-page application. Navigation, state updates, and rendering are asynchronous. Tests run faster than React's render cycle.

**How to avoid:**
- Use web-first assertions (`expect(locator).toBeVisible()`) — these auto-wait
- Avoid manual assertions like `expect(await page.getByText('x').isVisible()).toBe(true)`
- Add explicit waits only for non-assertion scenarios
- Increase `expect` timeout for slow renders: `expect.configure({ timeout: 10000 })`

```typescript
// Bad
const isVisible = await page.getByText('Resume saved').isVisible();
expect(isVisible).toBe(true);

// Good
await expect(page.getByText('Resume saved')).toBeVisible();
```

**Warning signs:**
- Tests pass in browser but fail in headless mode
- Flaky failures on CI but not local
- "Timeout exceeded" errors in test output

**Phase to address:** Phase 1 — Test Setup (configure timeouts and use web-first assertions)

---

### Pitfall 5: Hardcoded URLs Instead of baseURL

**What goes wrong:**
Tests work in development but fail when running against different environments (staging, CI). Tests load full URLs instead of relative paths, causing unnecessary full page reloads.

**Why it happens:**
Developers copy URLs from browser address bar or use absolute paths for "clarity."

**How to avoid:**
Set `baseURL` in config:
```typescript
export default defineConfig({
  use: {
    baseURL: 'http://localhost:3000',
  },
});
```
Then use relative paths in tests:
```typescript
await page.goto('/dashboard');  // goes to http://localhost:3000/dashboard
```

**Warning signs:**
- Tests contain strings like `localhost:3000` or full URLs
- Navigation doesn't reuse browser context
- Different baseURL requires changing many tests

**Phase to address:** Phase 1 — Test Configuration

---

### Pitfall 6: Misconfigured test runner options

**What goes wrong:**
Tests timeout unexpectedly, retries don't work, parallelism causes conflicts. Configuration doesn't apply correctly because options are placed in wrong location.

**Why it happens:**
Playwright docs specify that options like `retries`, `timeout`, `workers` are "top-level" and should NOT be in the `use` section. Developers assume all config goes under `use`.

**How to avoid:**
Place runner options at root level:
```typescript
export default defineConfig({
  // Top-level options
  timeout: 30000,
  retries: 2,
  workers: process.env.CI ? 1 : undefined,

  use: {
    // use-specific options
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
});
```

**Warning signs:**
- Tests don't retry on failure
- Timeouts feel inconsistent
- Parallelism issues in CI but not local

**Phase to address:** Phase 1 — Test Configuration

---

### Pitfall 7: Not accounting for webServer/port conflicts

**What goes wrong:**
Tests fail with "port already in use" or "connection refused" errors. Backend doesn't start before tests run. Tests try to connect to wrong port.

**Why it happens:**
Existing dev server runs on same port, or backend Express server hasn't started yet, or frontend and backend ports conflict.

**How to avoid:**
Configure `webServer` in Playwright config:
```typescript
export default defineConfig({
  webServer: {
    command: 'npm run dev',  // or 'npm run start' for production build
    url: 'http://localhost:3000',
    timeout: 120 * 1000,
    reuseExistingServer: !process.env.CI,
  },
});
```

**Warning signs:**
- "EADDRINUSE" errors in test output
- Tests fail on first run but pass on retry
- Need to manually start servers before tests

**Phase to address:** Phase 1 — Test Setup (define webServer configuration)

---

### Pitfall 8: Checking auth state into version control

**What goes wrong:**
Sensitive cookies and session tokens stored in `playwright/.auth/user.json` get committed to git. Credentials exposed in repository history. Other developers use stale auth state.

**Why it happens:**
Developers create auth setup once, forget to add to `.gitignore`, or don't realize the security implications.

**How to avoid:**
Add to `.gitignore`:
```
playwright/.auth/
```

Configure in `playwright.config.ts`:
```typescript
export default defineConfig({
  globalSetup: require.resolve('./global-setup'),
});
```

**Warning signs:**
- Auth files appear in `git status`
- Credentials visible in repo
- Tests fail for others but work for creator

**Phase to address:** Phase 1 — Test Setup (add .gitignore entries)

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Using UI for login | Avoids setup complexity | Slow tests, fragile auth | Never — use storageState |
| Single assertion per test | Fast to write | Misses integration issues | Only for separate unit-like flows |
| Hardcoded test data | Easy setup | Data conflicts, hard to maintain | Only for static reference data |
| Skipping browser projects | Faster local runs | Cross-browser bugs missed | Only during initial development |
| `test.only` for debugging | Runs single test | Forgotten in codebase | Always remove after debugging |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Express backend | Not waiting for server startup | Use `webServer` with timeout |
| React frontend | Not waiting for hydration | Use web-first assertions |
| Database | Not cleaning up between tests | Use `test.afterEach` or database reset |
| File uploads | Not handling async upload | Wait for upload indicator |
| PDF generation | Checking PDF immediately | Wait for download or success message |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| No parallelism | Test suite takes 30+ min | Configure `workers` and parallel mode | At ~20+ tests |
| Heavy fixture setup | Each test takes 10+ sec | Reuse browser context, use API for data | At ~50+ tests |
| No test splitting | CI timeout on large suite | Use sharding: `--shard=1/3` | At ~100+ tests |
| Screenshot on every failure | Disk space fills up | Limit `screenshot: 'only-on-failure'` | After many failed runs |

---

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Hardcoded credentials in tests | Exposed in repo, logs | Use environment variables |
| Auth state in git | Session hijacking | Add to `.gitignore` |
| Test admin accounts | Privilege escalation | Use least-privilege accounts |
| Real API keys in tests | Quota theft, rate limits | Use mock services |

---

## "Looks Done But Isn't" Checklist

- [ ] **Tests:** Use `getByRole` / `getByLabel` instead of CSS/XPath — verify selector strategy
- [ ] **Auth:** `globalSetup` created and `storageState` configured — verify auth works on fresh checkout
- [ ] **Isolation:** Each test creates own data — verify tests pass in parallel
- [ ] **Configuration:** `baseURL` set, runner options at top-level — verify no hardcoded URLs
- [ ] **webServer:** Configured with `reuseExistingServer` — verify works with existing dev server
- [ ] **Timeouts:** `expect` timeouts increased for slow React renders — verify no race conditions
- [ ] **CI:** Pipeline configured with `forbidOnly` and appropriate retries — verify tests catch `test.only`
- [ ] **Git:** `.auth` folder in `.gitignore` — verify no credentials in commits

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Broken auth | MEDIUM | Re-run setup script, update config to regenerate |
| Brittle selectors | HIGH | Audit all selectors, migrate to `getBy*` locators |
| Test coupling | HIGH | Refactor each test to create own data |
| Port conflicts | LOW | Kill existing processes, adjust webServer config |
| Timeouts on CI | LOW | Increase timeout values in config |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Brittle selectors | Phase 1: Test Setup | Code review of locator strategy |
| Test coupling | Phase 1: Test Setup | Run tests in parallel, verify isolation |
| Auth expiration | Phase 1: Test Setup | CI pipeline health check |
| Async waiting | Phase 1: Test Configuration | Use web-first assertions |
| Hardcoded URLs | Phase 1: Test Configuration | Grep for 'localhost' in test files |
| Runner misconfig | Phase 1: Test Configuration | Verify retries, workers settings |
| Port conflicts | Phase 1: Test Setup | Test against running dev server |
| Auth in git | Phase 1: Test Setup | Verify `.gitignore` entries |

---

## Sources

- Playwright Documentation: Test Configuration
- Playwright Documentation: Best Practices
- Playwright Documentation: Authentication
- Playwright Documentation: WebServer Configuration
- Cypress Best Practices (general E2E patterns apply)

---

*Pitfalls research for: E2E Testing with Playwright*
*Researched: 2026-03-16*