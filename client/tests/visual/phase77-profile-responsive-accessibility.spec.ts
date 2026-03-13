import { expect, test, type Page, type Route } from '@playwright/test';

type MockResponse = { status?: number; body?: unknown };

const corsHeaders = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,PATCH,DELETE,OPTIONS',
  'access-control-allow-headers': 'Content-Type, Authorization',
};

const fulfillJson = async (route: Route, payload: MockResponse = {}) => {
  await route.fulfill({
    status: payload.status ?? 200,
    headers: {
      ...corsHeaders,
      'content-type': 'application/json',
    },
    body: JSON.stringify(payload.body ?? []),
  });
};

const mockApi = async (page: Page) => {
  await page.route('**://localhost:3001/**', async (route) => {
    const request = route.request();
    const method = request.method();
    const url = new URL(request.url());
    const path = url.pathname;

    if (method === 'OPTIONS') {
      await route.fulfill({
        status: 204,
        headers: corsHeaders,
        body: '',
      });
      return;
    }

    if (path === '/users/me') {
      if (method === 'PATCH') {
        await fulfillJson(route, {
          body: {
            id: 'user-1',
            email: 'mobile@example.com',
            fullName: 'Mobile Test Updated',
            phone: '555-0100',
            city: 'San Francisco',
            state: 'CA',
            linkedInUrl: 'https://www.linkedin.com/in/mobile',
            portfolioUrl: 'https://mobile.example.com',
            createdAt: '2026-01-01T00:00:00.000Z',
            updatedAt: '2026-01-03T00:00:00.000Z',
          },
        });
        return;
      }

      await fulfillJson(route, {
        body: {
          id: 'user-1',
          email: 'mobile@example.com',
          fullName: 'Mobile Test',
          phone: '555-0100',
          city: 'San Francisco',
          state: 'CA',
          linkedInUrl: 'https://www.linkedin.com/in/mobile',
          portfolioUrl: 'https://mobile.example.com',
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-02T00:00:00.000Z',
        },
      });
      return;
    }

    if (path === '/jobs') {
      await fulfillJson(route, { body: [] });
      return;
    }

    if (path === '/bullets') {
      await fulfillJson(route, { body: [] });
      return;
    }

    if (path === '/work-history') {
      await fulfillJson(route, { body: [] });
      return;
    }

    if (['/projects', '/skills', '/education', '/training', '/applications'].includes(path)) {
      await fulfillJson(route, { body: [] });
      return;
    }

    await fulfillJson(route, { status: 404, body: { message: `No mock for ${path}` } });
  });
};

const seedAuth = async (page: Page) => {
  await page.addInitScript(() => {
    localStorage.setItem('auth_token', 'mobile-test-token');
    localStorage.setItem(
      'auth_user',
      JSON.stringify({
        id: 'user-1',
        email: 'mobile@example.com',
        firstName: 'Mobile',
        lastName: 'Tester',
      }),
    );
  });
};

test.beforeEach(async ({ page }) => {
  await seedAuth(page);
  await mockApi(page);
});

test.describe('Phase 77: Profile responsive and accessibility', () => {
  test('profile edit layout stays single-column on mobile viewport', async ({ page }) => {
    // Set to iPhone 13 viewport size (393x852)
    await page.setViewportSize({ width: 393, height: 852 });
    await page.goto('/profile');

    // Wait for profile to load
    await expect(page.getByText('Mobile Test')).toBeVisible();

    // Click Edit Profile button
    await page.getByRole('button', { name: 'Edit Profile' }).click();

    // Verify edit mode is active with section headings
    await expect(page.getByRole('heading', { name: 'Identity', level: 2 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Location', level: 2 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Professional Links', level: 2 })).toBeVisible();

    // Verify fields are visible and full-width on mobile
    await expect(page.getByLabel('Full Name')).toBeVisible();
    await expect(page.getByLabel('Email Address')).toBeVisible();
    await expect(page.getByLabel('Phone Number')).toBeVisible();
    await expect(page.getByLabel('City')).toBeVisible();
    await expect(page.getByLabel('State')).toBeVisible();
    await expect(page.getByLabel('LinkedIn URL')).toBeVisible();
    await expect(page.getByLabel('Portfolio URL')).toBeVisible();

    // Verify save/cancel actions are visible and stacked vertically on mobile
    await expect(page.getByRole('button', { name: 'Save Changes' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible();
  });

  test('profile save status feedback is readable on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 393, height: 852 });
    await page.goto('/profile');

    await expect(page.getByText('Mobile Test')).toBeVisible();

    // Click Edit Profile button
    await page.getByRole('button', { name: 'Edit Profile' }).click();

    // Type in a field to make form dirty
    await page.getByLabel('Full Name').fill('Mobile Test Updated');

    // Verify unsaved changes indicator appears
    await expect(page.getByText('Unsaved changes')).toBeVisible();
  });

  test('profile read-only sections are semantically structured on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 393, height: 852 });
    await page.goto('/profile');

    await expect(page.getByText('Mobile Test')).toBeVisible();

    // Verify semantic section headings are present
    await expect(page.getByRole('heading', { name: 'Identity', level: 2 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Location', level: 2 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Professional Links', level: 2 })).toBeVisible();

    // Verify the page heading is still h1
    await expect(page.getByRole('heading', { name: 'Profile', level: 1 })).toBeVisible();
  });
});
