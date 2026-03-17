import { test as base, expect } from '@playwright/test';
import type { AuthFixtures } from './fixtures/auth.fixture';

/**
 * Resume & Export E2E Tests
 *
 * Tests cover:
 * - RES-01: User can create a new resume through the builder wizard
 * - RES-02: Created resume appears in user's resume list
 * - EXP-01: User can export resume as PDF
 * - EXP-02: PDF download is triggered successfully
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';
const test = base.extend<AuthFixtures>({});

export { test, expect };

test.describe('Resume Creation & Export', () => {
  test('RES-01: Create resume through builder wizard', async ({ page }) => {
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

    // Step 1: Personal Info - enter resume name using label selector
    await page.getByLabel('Resume Name').fill('Test Resume');
    await page.click('button:has-text("Next")');

    // Step 2: Contact Header (may auto-populate from profile)
    // Accept auto-populated fields by clicking Next
    await page.click('button:has-text("Next")');

    // Step 3: Experience - skip with Next
    await page.click('button:has-text("Next")');

    // Step 4: Projects - skip with Next
    await page.click('button:has-text("Next")');

    // Step 5: Skills - skip with Next
    await page.click('button:has-text("Next")');

    // Step 6: Education - skip with Next
    await page.click('button:has-text("Next")');

    // Step 7: Review & Export - verify we're on final step
    await expect(page.getByRole('heading', { name: 'Review & Export' })).toBeVisible();

    // Save the resume
    await page.click('button.workflow-review-save');

    // Should show success snackbar
    const snackbar = page.locator('.MuiSnackbar-root');
    await expect(snackbar).toContainText(/saved/i, { timeout: 15000 });
  });

  test('RES-02: Created resume appears in dashboard list', async ({ page }) => {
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

    // Fill resume name in Personal Info step
    await page.getByLabel('Resume Name').fill('My Test Resume');

    // Click Next through all steps to final step (6 Next clicks)
    await page.click('button:has-text("Next")');
    await page.click('button:has-text("Next")');
    await page.click('button:has-text("Next")');
    await page.click('button:has-text("Next")');
    await page.click('button:has-text("Next")');
    await page.click('button:has-text("Next")');

    // Save the resume
    await page.click('button.workflow-review-save');

    // Wait for save to complete
    await page.waitForTimeout(1000);

    // Navigate to dashboard
    await page.goto(`${BASE_URL}/dashboard`);

    // Resume should appear in the list
    await expect(page.locator('text=My Test Resume')).toBeVisible();
  });

  test('EXP-01: Export resume as PDF', async ({ page }) => {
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

    // Fill resume name
    await page.getByLabel('Resume Name').fill('Export Test Resume');

    // Click Next through all steps (6 Next clicks to reach final step)
    await page.click('button:has-text("Next")');
    await page.click('button:has-text("Next")');
    await page.click('button:has-text("Next")');
    await page.click('button:has-text("Next")');
    await page.click('button:has-text("Next")');
    await page.click('button:has-text("Next")');

    // Click export button
    await page.click('button.workflow-review-export');

    // Wait for success message
    const snackbar = page.locator('.MuiSnackbar-root');
    await expect(snackbar).toContainText(/exported successfully/i, { timeout: 15000 });
  });

  test('EXP-02: PDF download is triggered successfully', async ({ page }) => {
    // Set up download listener BEFORE triggering the export
    const downloadPromise = page.waitForEvent('download', { timeout: 15000 });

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

    // Fill resume name
    await page.getByLabel('Resume Name').fill('PDF Download Test');

    // Click Next through all steps (6 Next clicks to reach final step)
    await page.click('button:has-text("Next")');
    await page.click('button:has-text("Next")');
    await page.click('button:has-text("Next")');
    await page.click('button:has-text("Next")');
    await page.click('button:has-text("Next")');
    await page.click('button:has-text("Next")');

    // Trigger export - download should start
    await page.click('button.workflow-review-export');

    // Wait for download event
    const download = await downloadPromise;

    // Verify PDF file
    expect(download.suggestedFilename()).toMatch(/\.pdf$/);
  });
});