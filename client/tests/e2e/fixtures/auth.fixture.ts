import { test as base, Page } from '@playwright/test';

/**
 * Authentication fixtures for E2E tests
 *
 * Provides authenticated page state and helper functions for login flows.
 */

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthFixtures {
  authenticatedPage: Page;
  createAuthState: (page: Page, credentials: AuthCredentials) => Promise<void>;
}

// Extend Playwright test with auth fixtures
export const test = base.extend<AuthFixtures>({
  authenticatedPage: async ({ page }, use) => {
    // This will be set up by tests that need authentication
    await use(page);
  },

  createAuthState: async ({ page }, use) => {
    const createAuthStateFn = async (page: Page, credentials: AuthCredentials) => {
      // Navigate to login page
      await page.goto('/login');

      // Fill in credentials
      await page.fill('input[name="email"]', credentials.email);
      await page.fill('input[name="password"]', credentials.password);

      // Submit form
      await page.click('button[type="submit"]');

      // Wait for navigation to dashboard
      await page.waitForURL('/dashboard', { timeout: 10000 });
    };

    await use(createAuthStateFn);
  },
});

export { expect } from '@playwright/test';
