# E2E Test Research: Playwright Testing for Resume Hub

**Domain:** End-to-End Testing with Playwright
**Researched:** 2026-03-16
**Confidence:** HIGH (Playwright 1.57.0 already installed, config exists)

## Test Landscape

### Table Stakes (Critical User Flows)

Tests users assume pass. Broken tests = broken app perception.

| Test Scenario | Why Critical | Complexity | Notes |
|--------------|---------------|------------|-------|
| User Registration flow | New users cannot join without it | LOW | Form validation, API call, redirect to dashboard |
| User Login flow | Existing users cannot access app | LOW | Credentials validation, session creation, redirect |
| User Logout flow | Users need to end session securely | LOW | Clear session, redirect to landing |
| Create New Resume flow | Core value prop - users cannot build resumes | MEDIUM | Multi-step wizard, form validation, save |
| Resume PDF Export | Users need tangible output | MEDIUM | Download triggers, file format validation |
| Dashboard loads after login | Entry point for authenticated users | LOW | Data fetching, rendering |

### Differentiators (High-Value Integration Tests)

Tests that catch integration issues between components.

| Test Scenario | Value Proposition | Complexity | Notes |
|--------------|-------------------|------------|-------|
| Resume pre-populates from profile | Header Auto-Population (v3.13) | MEDIUM | API fetch, field mapping, form population |
| Edit existing resume | Resume management | MEDIUM | Load draft, modify, save |
| Delete resume with confirmation | Data cleanup | MEDIUM | Modal, confirmation, API call |
| Application tracking flow | Job management (v3.3+) | HIGH | Multi-step, status updates |

### Anti-Features (Tests to Skip for v3.14)

Tests that seem valuable but add noise without catching real bugs.

| Test Area | Why Skip | Alternative |
|-----------|----------|-------------|
| Visual regression tests | Already have visual tests in /tests/visual | Focus on functional E2E only |
| Performance benchmarks | Needs different tooling | Add later with Lighthouse CI |
| Accessibility audit | Already have axe in vitest | Focus on user flow tests |
| Multi-browser matrix | Chrome only for v3.14 | Add Firefox/Safari after MVP |

## Test Dependencies

```
[User Registration]
    └──requires──> [User Login]
                       └──requires──> [Create Resume]
                                           └──requires──> [Export PDF]

[Dashboard loads] ──depends on──> [User is authenticated]
[Resume builds] ──depends on──> [User has profile data]
```

### Dependency Notes

- **Registration must work before login tests:** Login requires existing user
- **Authentication required for all protected routes:** Middleware blocks unauthenticated access
- **Profile data needed for header pre-population:** Tests should handle empty profile gracefully
- **Resume must exist before export:** Export requires saved resume ID

## MVP Test Suite (v3.14)

### P1 - Must Have

Critical path tests that must pass before release.

1. **Auth-Flow-01: User Registration**
   - Navigate to /register
   - Fill form with valid email, password, confirm password
   - Submit and verify redirect to dashboard
   - Verify user appears in database

2. **Auth-Flow-02: User Login**
   - Navigate to /login
   - Enter registered credentials
   - Submit and verify redirect to dashboard
   - Verify session cookie/token set

3. **Auth-Flow-03: User Logout**
   - Login first (prerequisite)
   - Click logout button/link
   - Verify redirect to landing page
   - Verify session cleared

4. **Resume-Create-01: New Resume Creation**
   - Login (prerequisite)
   - Navigate to /resumes/build
   - Complete ContactHeaderStep (name, email, phone)
   - Complete WorkHistoryStep (add at least one job)
   - Complete SkillsStep (add at least one skill)
   - Save resume
   - Verify resume appears in dashboard

5. **Resume-Export-01: PDF Export**
   - Login (prerequisite)
   - Create or use existing resume
   - Click export/download button
   - Verify PDF file downloads
   - Verify PDF contains expected content

### P2 - Should Have

Important integration tests.

6. **Auth-Flow-04: Registration Validation**
   - Submit empty form - verify error messages
   - Submit mismatched passwords - verify error
   - Submit existing email - verify error

7. **Auth-Flow-05: Login Validation**
   - Submit wrong password - verify error
   - Submit non-existent email - verify error
   - Submit empty fields - verify error

8. **Resume-Create-02: Resume Header Pre-population**
   - Login with user who has profile data
   - Navigate to /resumes/build (new resume)
   - Verify header fields pre-populated from profile

9. **Resume-Edit-01: Edit Existing Resume**
   - Login (prerequisite)
   - Go to dashboard
   - Click on existing resume
   - Modify a field
   - Save
   - Verify changes persisted

10. **Resume-Delete-01: Delete Resume**
    - Login (prerequisite)
    - Go to dashboard with existing resume
    - Click delete
    - Confirm in modal
    - Verify resume removed from list

### P3 - Nice to Have

Tests to add after core flows verified.

11. **Dashboard-01: Dashboard Loads**
    - Login
    - Verify dashboard loads with stats
    - Verify recent resumes appear

12. **App-Track-01: Create Application**
    - Login
    - Navigate to /applications
    - Create new application with resume
    - Verify application appears in list

## Test Implementation Structure

```
client/
  tests/
    e2e/
      auth.spec.ts          # Auth flow tests
      resume-create.spec.ts # Resume creation tests
      resume-export.spec.ts # PDF export tests
      resume-edit.spec.ts   # Resume management tests
      dashboard.spec.ts     # Dashboard tests
      applications.spec.ts # Application tracking
    visual/                 # Existing visual tests
```

### Recommended Config Updates

Current config (`playwright.config.ts`) points to `tests/visual/`. For E2E tests, create:

1. **Separate E2E config** or update testDir to include both:
   ```typescript
   // Option: Separate e2e config
   testDir: './tests/e2e',
   use: {
     baseURL: 'http://127.0.0.1:4173',
     // ... existing config
   },
   webServer: {
     command: 'npm run dev -- --host 127.0.0.1 --port 4173',
     // ... existing config
   }
   ```

2. **Add npm script:**
   ```json
   "test:e2e": "playwright test",
   "test:e2e:headed": "playwright test --headed"
   ```

## Test Patterns to Follow

### Page Object Pattern
```typescript
// Example: tests/e2e/pages/LoginPage.ts
import { Page } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) {}

  async navigate() {
    await this.page.goto('/login');
  }

  async login(email: string, password: string) {
    await this.page.fill('[data-testid=email-input]', email);
    await this.page.fill('[data-testid=password-input]', password);
    await this.page.click('[data-testid=login-button]');
  }
}
```

### Test Fixture for Auth
```typescript
// tests/e2e/fixtures/auth.ts
import { test as base } from '@playwright/test';

export const test = base.extend({
  // Create authenticated page for each test
});
```

### Selective Execution
```bash
# Run only auth tests
npm run e2e -- --grep "auth"

# Run only critical tests
npm run e2e -- --grep "Auth-Flow-0[1-3]|Resume-Create-0[1-5]"
```

## Priority Matrix

| Test Scenario | User Value | Implementation Cost | Priority |
|--------------|------------|---------------------|----------|
| User Registration | HIGH | LOW | P1 |
| User Login | HIGH | LOW | P1 |
| User Logout | HIGH | LOW | P1 |
| Create Resume | HIGH | MEDIUM | P1 |
| Export PDF | HIGH | MEDIUM | P1 |
| Registration Validation | MEDIUM | LOW | P2 |
| Login Validation | MEDIUM | LOW | P2 |
| Header Pre-population | HIGH | MEDIUM | P2 |
| Edit Resume | HIGH | MEDIUM | P2 |
| Delete Resume | MEDIUM | MEDIUM | P2 |
| Dashboard Loads | LOW | LOW | P3 |
| Application Tracking | MEDIUM | HIGH | P3 |

## Sources

- Existing Playwright config: `client/playwright.config.ts`
- Playwright installed: `@playwright/test` v1.57.0
- Test scripts: `test:visual`, `test:visual:update` in package.json
- Routes defined in: `client/src/routes.tsx`
- Project context: `.planning/PROJECT.md` (v3.14 E2E Testing milestone)

---

*E2E Test Research for: Resume Hub v3.14*
*Researched: 2026-03-16*