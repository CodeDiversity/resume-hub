# Phase 101: Resume & Export Tests - Research

**Researched:** 2026-03-17
**Domain:** Playwright E2E Resume Creation and PDF Export Testing
**Confidence:** HIGH

## Summary

This phase creates end-to-end tests for resume creation and PDF export flows in Resume Hub. Building on Phase 99's test infrastructure and Phase 100's authentication tests, Phase 101 will verify the resume builder wizard (RES-01, RES-02) and PDF export functionality (EXP-01, EXP-02). The project uses React with MUI, a multi-step wizard workflow, and @react-pdf/renderer for PDF generation.

**Primary recommendation:** Create test spec at `client/tests/e2e/resume.spec.ts` using the existing auth fixture for authentication, covering resume creation through the builder wizard and PDF export download verification.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| RES-01 | User can create a new resume through the builder wizard | BuildResumeWorkflow.tsx has 7-step wizard (personal-info -> contact-header -> experience -> projects -> skills -> education -> review-export), accessible at /resumes/build |
| RES-02 | Created resume appears in user's resume list | Dashboard.tsx displays resumes via useGetResumesQuery, shows resume name, last modified, visibility toggle |
| EXP-01 | User can export resume as PDF | ReviewExportStep.tsx has "Export Resume" button with className "workflow-review-export", triggers exportResume() function |
| EXP-02 | PDF download is triggered successfully | exportResume() creates blob and triggers download via anchor click, success snackbar "Resume exported successfully" |

## Standard Stack

### Core (from Phases 99-100)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @playwright/test | ^1.57.0 | E2E testing framework | Already installed and configured |
| playwright.e2e.config.ts | N/A | E2E config | Created in Phase 99 |
| auth.fixture.ts | N/A | Authentication helper | Created in Phase 100 |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @react-pdf/renderer | N/A | PDF generation | Used by exportResume() in BuildResumeWorkflow |
| React Router | N/A | Navigation | Routes: /dashboard, /resumes/build |

## Architecture Patterns

### Recommended Project Structure
```
client/tests/e2e/
├── fixtures/
│   ├── auth.fixture.ts       # Existing from Phase 99
│   └── database.fixture.ts   # Existing from Phase 99
├── auth.spec.ts              # Existing from Phase 100
└── resume.spec.ts             # NEW: Resume creation and export tests
```

### Pattern 1: Resume Test Spec
**What:** Playwright test spec covering resume creation wizard and PDF export
**When to use:** Verifying RES-01, RES-02, EXP-01, EXP-02 requirements
**Example:**
```typescript
// client/tests/e2e/resume.spec.ts
import { test as base, expect } from '@playwright/test';
import { test as authTest, type AuthFixtures } from './fixtures/auth.fixture';

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';
const test = base.extend<AuthFixtures>({});

export { test, expect };

test.describe('Resume Creation & Export', () => {
  // RES-01: User can create a new resume through the builder wizard
  test('RES-01: Create resume through builder wizard', async ({ page, createAuthState }) => {
    // First authenticate
    const uniqueEmail = `test+${Date.now()}@example.com`;
    const password = 'SecurePassword123!';

    // Register a new user
    await page.goto(`${BASE_URL}/register`);
    await page.fill('input[name="email"]', uniqueEmail);
    await page.fill('input[name="password"]', password);
    await page.fill('input[name="confirmPassword"]', password);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/(dashboard|onboarding)/, { timeout: 10000 });

    // Navigate to build resume
    await page.goto(`${BASE_URL}/resumes/build`);

    // Step 1: Personal Info - enter resume name
    await page.fill('input[name="name"]', 'Test Resume');
    await page.click('button:has-text("Next")');

    // Step 2: Contact Header (may auto-populate from profile)
    await page.click('button:has-text("Next")');

    // Step 3-6: Experience, Projects, Skills, Education (skip for minimal test)
    // Click Next through remaining steps
    for (let i = 0; i < 4; i++) {
      await page.click('button:has-text("Next")');
    }

    // Step 7: Review & Export
    await expect(page.locator('text=Review & Export')).toBeVisible();

    // Save the resume
    await page.click('button.workflow-review-save');

    // Should show success snackbar
    const snackbar = page.locator('.MuiSnackbar-root');
    await expect(snackbar).toContainText(/saved/i, { timeout: 10000 });
  });

  // RES-02: Created resume appears in user's resume list
  test('RES-02: Created resume appears in dashboard list', async ({ page, createAuthState }) => {
    // Create authenticated user
    const uniqueEmail = `test+${Date.now()}@example.com`;
    const password = 'SecurePassword123!';

    await page.goto(`${BASE_URL}/register`);
    await page.fill('input[name="email"]', uniqueEmail);
    await page.fill('input[name="password"]', password);
    await page.fill('input[name="confirmPassword"]', password);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/(dashboard|onboarding)/, { timeout: 10000 });

    // Navigate to build resume and create a resume
    await page.goto(`${BASE_URL}/resumes/build`);
    await page.fill('input[name="name"]', 'My Test Resume');

    // Navigate to final step
    for (let i = 0; i < 6; i++) {
      await page.click('button:has-text("Next")');
    }

    // Save the resume
    await page.click('button.workflow-review-save');
    await page.waitForTimeout(1000);

    // Go to dashboard
    await page.goto(`${BASE_URL}/dashboard`);

    // Resume should appear in the list
    await expect(page.locator('text=My Test Resume')).toBeVisible();
  });

  // EXP-01: User can export resume as PDF
  test('EXP-01: Export resume as PDF', async ({ page }) => {
    // Register and create resume (similar to above)
    const uniqueEmail = `test+${Date.now()}@example.com`;
    const password = 'SecurePassword123!';

    await page.goto(`${BASE_URL}/register`);
    await page.fill('input[name="email"]', uniqueEmail);
    await page.fill('input[name="password"]', password);
    await page.fill('input[name="confirmPassword"]', password);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/(dashboard|onboarding)/, { timeout: 10000 });

    // Create resume quickly
    await page.goto(`${BASE_URL}/resumes/build`);
    await page.fill('input[name="name"]', 'Export Test Resume');
    for (let i = 0; i < 6; i++) {
      await page.click('button:has-text("Next")');
    }

    // Click export button
    await page.click('button.workflow-review-export');

    // Wait for success message
    const snackbar = page.locator('.MuiSnackbar-root');
    await expect(snackbar).toContainText(/exported successfully/i, { timeout: 15000 });
  });

  // EXP-02: PDF download is triggered successfully
  test('EXP-02: PDF download is triggered', async ({ page }) => {
    // Set up download listener
    const downloadPromise = page.waitForEvent('download', { timeout: 15000 });

    // Register and create resume
    const uniqueEmail = `test+${Date.now()}@example.com`;
    const password = 'SecurePassword123!';

    await page.goto(`${BASE_URL}/register`);
    await page.fill('input[name="email"]', uniqueEmail);
    await page.fill('input[name="password"]', password);
    await page.fill('input[name="confirmPassword"]', password);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/(dashboard|onboarding)/, { timeout: 10000 });

    // Create resume
    await page.goto(`${BASE_URL}/resumes/build`);
    await page.fill('input[name="name"]', 'PDF Download Test');
    for (let i = 0; i < 6; i++) {
      await page.click('button:has-text("Next")');
    }

    // Trigger export - download should start
    await page.click('button.workflow-review-export');

    // Wait for download event
    const download = await downloadPromise;

    // Verify PDF file
    expect(download.suggestedFilename()).toMatch(/\.pdf$/);
  });
});
```

### Pattern 2: Using Download Events for PDF Verification
**What:** Verify PDF download using Playwright's download event
**When to use:** Testing EXP-02 - verifying PDF download is triggered
**Example:**
```typescript
test('PDF download verification', async ({ page }) => {
  // Set up download listener BEFORE triggering the action
  const downloadPromise = page.waitForEvent('download');

  // Trigger export
  await page.click('button.workflow-review-export');

  // Wait for download
  const download = await downloadPromise;

  // Verify filename
  expect(download.suggestedFilename()).toBe('test-resume.pdf');

  // Optionally save the file
  await download.saveAs('/tmp/test-resume.pdf');
});
```

### Pattern 3: Step Navigation in Builder Wizard
**What:** Navigate through the multi-step resume builder
**When to use:** RES-01 - testing full wizard flow
**Example:**
```typescript
// Navigate through all 7 steps
const steps = [
  'Personal Info',
  'Contact Header',
  'Experience',
  'Projects',
  'Skills',
  'Organize',
  'Review & Export'
];

// At each step, can fill form and click Next
for (const step of steps.slice(0, -1)) { // Skip last step
  await expect(page.locator(`text=${step}`)).toBeVisible();
  // Fill step-specific fields...
  await page.click('button:has-text("Next")');
}

// Final step - Review & Export
await expect(page.locator('text=Review & Export')).toBeVisible();
```

## Common Pitfalls

### Pitfall 1: Profile Auto-Population Timing
**What goes wrong:** Tests fail because contact header auto-populates from profile
**Why it happens:** BuildResumeWorkflow.tsx calls getProfile() on mount (line 434-448)
**How to avoid:** Accept auto-populated fields or wait for loading to complete
**Warning signs:** Tests see pre-filled fields in Contact Header step

### Pitfall 2: Multi-step Navigation State
**What goes wrong:** Tests fail when clicking Next too quickly before state updates
**Why it happens:** Each step transition triggers state updates and UI re-renders
**How to avoid:** Use `waitForURL` or wait for step indicator to change
**Warning signs:** Tests click Next but stay on same step

### Pitfall 3: PDF Generation Timeout
**What goes wrong:** Export test times out waiting for PDF generation
**Why it happens:** @react-pdf/renderer PDF generation can be slow (large DOM)
**How to avoid:** Increase timeout to 15-20 seconds for export tests
**Warning signs:** "Timeout exceeded" errors on export button click

### Pitfall 4: Download Event Not Firing
**What goes wrong:** waitForEvent('download') never resolves
**Why it happens:** Download happens in new tab or is blocked
**How to avoid:** Ensure no popup blockers, check download path configuration
**Warning signs:** Test hangs on export, no PDF file created

### Pitfall 5: Missing Resume Data for Export
**What goes wrong:** Export succeeds but PDF is empty/incomplete
**Why it happens:** No bullets, skills, or experience selected before export
**How to avoid:** Either select minimal content OR test export of empty resume (valid use case)
**Warning signs:** PDF file exists but is very small (< 1KB)

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Authentication | Manual login flow | createAuthState fixture | Handles form submission, redirects, error states |
| URL assertions | String matching | toHaveURL with timeout | Built-in waitForNavigation, handles redirects |
| PDF download verification | Check file system | page.waitForEvent('download') | Built-in Playwright download handling |
| Step navigation | Manual element clicks | WorkflowProgressRail step indicators | More reliable step verification |

## Code Examples

### Test File Structure
```typescript
// client/tests/e2e/resume.spec.ts
import { test as base, expect } from '@playwright/test';
import { test as authTest, type AuthFixtures } from './fixtures/auth.fixture';

/**
 * Resume & Export E2E Tests
 *
 * Tests cover:
 * - RES-01: Resume creation through builder wizard
 * - RES-02: Created resume appears in dashboard list
 * - EXP-01: Export resume as PDF
 * - EXP-02: PDF download is triggered
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';
const test = base.extend<AuthFixtures>({});

export { test, expect };

test.describe('Resume Creation & Export', () => {
  // Test cases...
});
```

### Selecting Form Fields by Name
```typescript
// Personal Info step
await page.fill('input[name="name"]', 'My Resume');

// Contact Header step
await page.fill('input[name="headerDisplayName"]', 'John Doe');
await page.fill('input[name="headerEmail"]', 'john@example.com');
```

### Verifying Resume in Dashboard List
```typescript
// After creating resume, navigate to dashboard
await page.goto(`${BASE_URL}/dashboard`);

// Resume list is in a Paper/List component
const resumeList = page.locator('.MuiList-root');
await expect(resumeList).toContainText('My Resume');
```

## Open Questions

1. **Should tests create complete resumes with bullets?**
   - What we know: Resume can be created with minimal data (just name)
   - What's unclear: Should tests add actual content or test empty resume?
   - Recommendation: Test minimal resume creation (name only) for RES-01, add content for export test to ensure PDF has content

2. **How to handle profile auto-population in tests?**
   - What we know: New resumes auto-populate from user profile (getProfile API)
   - What's unclear: Should tests mock profile or accept auto-populated data?
   - Recommendation: Accept auto-populated data - tests should verify the feature works

3. **Should EXP-02 verify PDF content or just download?**
   - What we know: Playwright can verify download happened and filename
   - What's unclear: Should tests parse PDF to verify content?
   - Recommendation: Just verify download triggers - content validation is unit test territory

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Playwright @1.57.0 |
| Config file | `playwright.e2e.config.ts` (from Phase 99) |
| Quick run command | `npm run test:e2e -- --grep "Resume"` |
| Full suite command | `npm run test:e2e` |
| UI mode | `npm run test:e2e:ui` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|--------------|
| RES-01 | User can create resume through builder wizard | E2E | `npm run test:e2e -- --grep "RES-01"` | TBD - creates file |
| RES-02 | Created resume appears in user's resume list | E2E | `npm run test:e2e -- --grep "RES-02"` | TBD - creates file |
| EXP-01 | User can export resume as PDF | E2E | `npm run test:e2e -- --grep "EXP-01"` | TBD - creates file |
| EXP-02 | PDF download is triggered successfully | E2E | `npm run test:e2e -- --grep "EXP-02"` | TBD - creates file |

### Sampling Rate
- **Per task commit:** `npm run test:e2e -- --grep "Resume"`
- **Per wave merge:** Full `npm run test:e2e`
- **Phase gate:** All 4 resume/export tests pass

### Wave 0 Gaps
- [ ] `client/tests/e2e/resume.spec.ts` - Covers RES-01, RES-02, EXP-01, EXP-02
- [ ] `client/tests/e2e/fixtures/auth.fixture.ts` - Already exists from Phase 99

## Sources

### Primary (HIGH confidence)
- [Playwright Test](https://playwright.dev/docs/test-api/class-test) - test, expect API
- [Playwright Downloads](https://playwright.dev/docs/downloads) - download event handling
- Existing fixtures: `client/tests/e2e/fixtures/auth.fixture.ts`
- Existing config: `playwright.e2e.config.ts`

### Secondary (MEDIUM confidence)
- Resume builder: `client/src/features/resumes/components/build-resume/BuildResumeWorkflow.tsx`
- Export step: `client/src/features/resumes/components/build-resume/steps/ReviewExportStep.tsx`
- Dashboard: `client/src/pages/Dashboard.tsx` (resume list display)
- Routes: `client/src/routes.tsx` (/resumes/build, /dashboard)

### Tertiary (LOW confidence)
- None required - existing code provides all needed selectors and behaviors

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Phase 99/100 established infrastructure, confirmed working
- Architecture: HIGH - Test spec pattern well-established from Phase 100 auth tests
- Pitfalls: MEDIUM - Based on common Playwright testing patterns, verified against existing code

**Research date:** 2026-03-17
**Valid until:** 2026-04-17 (30 days - stable technology)
