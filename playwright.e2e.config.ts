import { defineConfig, devices } from '@playwright/test';

/**
 * E2E Test Configuration
 *
 * Runs tests against a full-stack environment with both client and server.
 * - Server runs on port 3000
 * - Client runs on port 5173
 * - Tests authenticate via storageState helper
 * - Tests have isolated database state via TEST_DATABASE_URL
 */
export default defineConfig({
  testDir: './client/tests/e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'html',
  timeout: 30_000,
  expect: {
    timeout: 5000,
  },
  use: {
    ...devices['Desktop Chrome'],
    viewport: { width: 1280, height: 720 },
    baseURL: 'http://localhost:5173',
    colorScheme: 'light',
    locale: 'en-US',
    timezoneId: 'America/New_York',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      command: 'cd server && npm run start:dev',
      url: 'http://localhost:3000',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: 'cd client && npm run dev',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
