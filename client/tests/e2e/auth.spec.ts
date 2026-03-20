import { test as base, Page, expect } from '@playwright/test';
import { test as authTest, createAuthState, type AuthFixtures } from './fixtures/auth.fixture';

/**
 * Authentication E2E Tests
 *
 * Tests cover:
 * - AUTH-01: User registration with email and password
 * - AUTH-02: Registration confirmation (success snackbar)
 * - AUTH-03: Login with valid credentials
 * - AUTH-04: Login with invalid credentials (error handling)
 * - AUTH-05: Logout and session termination
 */
const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';
const test = base.extend<AuthFixtures>({});

export { test, expect };

test.describe('Authentication', () => {
  test('AUTH-01: Register with email and password', async ({ page }) => {
    const uniqueEmail = `test+${Date.now()}@example.com`;
    const password = 'SecurePassword123!';

    // Navigate to registration page
    await page.goto(`${BASE_URL}/register`);

    // Fill registration form
    await page.fill('input[name="email"]', uniqueEmail);
    await page.fill('input[name="password"]', password);
    await page.fill('input[name="confirmPassword"]', password);

    // Submit form
    await page.click('button[type="submit"]');

    // Wait for redirect to onboarding or dashboard
    await page.waitForURL(/\/(dashboard|onboarding)/, { timeout: 10000 });
  });

  test('AUTH-02: Registration confirmation shows success message', async ({ page }) => {
    const uniqueEmail = `test+${Date.now()}@example.com`;
    const password = 'SecurePassword123!';

    // Navigate to registration page
    await page.goto(`${BASE_URL}/register`);

    // Fill registration form
    await page.fill('input[name="email"]', uniqueEmail);
    await page.fill('input[name="password"]', password);
    await page.fill('input[name="confirmPassword"]', password);

    // Submit form
    await page.click('button[type="submit"]');

    // Wait for success snackbar to appear
    const snackbar = page.locator('.MuiSnackbar-root');
    await expect(snackbar).toBeVisible({ timeout: 10000 });

    // Check for success message
    await expect(snackbar).toContainText(/registration successful/i, { timeout: 5000 });
  });

  test('AUTH-03: Login with valid credentials redirects to dashboard', async ({ page }) => {
    // First register a user
    const uniqueEmail = `test+${Date.now()}@example.com`;
    const password = 'SecurePassword123!';

    await page.goto(`${BASE_URL}/register`);
    await page.fill('input[name="email"]', uniqueEmail);
    await page.fill('input[name="password"]', password);
    await page.fill('input[name="confirmPassword"]', password);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/(dashboard|onboarding)/, { timeout: 10000 });

    // Now test login with valid credentials
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[name="email"]', uniqueEmail);
    await page.fill('input[name="password"]', password);
    await page.click('button[type="submit"]');

    // Should redirect to dashboard or onboarding
    await page.waitForURL(/\/(dashboard|onboarding)/, { timeout: 10000 });
  });

  test('AUTH-04: Login with invalid credentials shows error', async ({ page }) => {
    // Navigate to login page
    await page.goto(`${BASE_URL}/login`);

    // Fill with invalid credentials
    await page.fill('input[name="email"]', 'nonexistent@example.com');
    await page.fill('input[name="password"]', 'WrongPassword123!');

    // Submit form
    await page.click('button[type="submit"]');

    // Wait for error snackbar to appear
    const snackbar = page.locator('.MuiSnackbar-root');
    await expect(snackbar).toBeVisible({ timeout: 10000 });

    // Check for error message (invalid credentials or user not found)
    await expect(snackbar).toContainText(/invalid credentials|user not found|incorrect password|login failed/i, { timeout: 5000 });
  });

  test('AUTH-05: Logout terminates session', async ({ page }) => {
    // First register and login a user
    const uniqueEmail = `test+${Date.now()}@example.com`;
    const password = 'SecurePassword123!';

    await page.goto(`${BASE_URL}/register`);
    await page.fill('input[name="email"]', uniqueEmail);
    await page.fill('input[name="password"]', password);
    await page.fill('input[name="confirmPassword"]', password);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/(dashboard|onboarding)/, { timeout: 10000 });

    // Click logout button
    const logoutButton = page.locator('button:has-text("Logout")');
    await expect(logoutButton).toBeVisible();
    await logoutButton.click();

    // Should redirect to login page
    await page.waitForURL(`${BASE_URL}/login`, { timeout: 10000 });

    // Try to access protected route (dashboard)
    await page.goto(`${BASE_URL}/dashboard`);

    // Should be redirected back to login (session terminated)
    await page.waitForURL(`${BASE_URL}/login`, { timeout: 10000 });
  });
});
