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

    if (path === '/jobs') {
      await fulfillJson(route, {
        body: [
          {
            id: 'job-1',
            company: 'Acme Corp',
            title: 'Senior Engineer',
            source: 'manual',
            userId: 'user-1',
            createdAt: '2024-01-01T00:00:00.000Z',
            updatedAt: '2024-01-01T00:00:00.000Z',
          },
        ],
      });
      return;
    }

    if (path === '/bullets') {
      await fulfillJson(route, { body: [] });
      return;
    }

    if (path === '/work-history') {
      await fulfillJson(route, {
        body: [
          {
            id: 'wh-1',
            company: 'Acme Corp',
            title: 'Senior Engineer',
            startDate: '2022-01-01',
            endDate: null,
            userId: 'user-1',
            createdAt: '2024-01-01T00:00:00.000Z',
            updatedAt: '2024-01-01T00:00:00.000Z',
            bullets: [],
          },
        ],
      });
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
    localStorage.setItem('auth_token', 'visual-test-token');
    localStorage.setItem(
      'auth_user',
      JSON.stringify({
        id: 'user-1',
        email: 'visual@example.com',
        firstName: 'Visual',
        lastName: 'Tester',
      }),
    );
  });
};

test.beforeEach(async ({ page }) => {
  await seedAuth(page);
  await mockApi(page);
});

test('captures grouped desktop IA with active destination state', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/jobs');

  const desktopAppBar = page.locator('header');

  await expect(page.getByRole('button', { name: 'Jobs' })).toHaveAttribute('aria-current', 'page');
  await expect(desktopAppBar.locator('.MuiTypography-overline', { hasText: 'Overview' })).toBeVisible();
  await expect(desktopAppBar.locator('.MuiTypography-overline', { hasText: 'Prepare' })).toBeVisible();
  await expect(desktopAppBar.locator('.MuiTypography-overline', { hasText: 'Build' })).toBeVisible();
  await expect(desktopAppBar.locator('.MuiTypography-overline', { hasText: 'Profile' })).toBeVisible();

  await expect(page).toHaveScreenshot('phase31-navigation-desktop-grouped-active.png', { fullPage: true });
});

test('captures grouped mobile drawer IA with profile destinations and utility footer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/skills');

  await page.getByRole('button', { name: 'Open navigation menu' }).click();

  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Prepare' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Build' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Profile' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Work History' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Projects' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Education' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Training' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Skills' })).toHaveAttribute('aria-current', 'page');

  const utilityFooter = page.getByTestId('mobile-utility-footer');
  await expect(utilityFooter.getByText('Signed in')).toBeVisible();
  await expect(utilityFooter.getByText('visual@example.com')).toBeVisible();
  await expect(utilityFooter.getByRole('button', { name: 'Logout' })).toBeVisible();

  await expect(page).toHaveScreenshot('phase31-navigation-mobile-drawer-grouped.png', { fullPage: true });
});
