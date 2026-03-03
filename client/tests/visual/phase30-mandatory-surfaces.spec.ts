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
            bullets: [
              { id: 'wh-bullet-1', text: 'Led migration', strength: 5 },
              { id: 'wh-bullet-2', text: 'Improved latency', strength: 4 },
            ],
          },
        ],
      });
      return;
    }

    if (['/projects', '/skills', '/education', '/training'].includes(path)) {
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

test('captures desktop navigation default and focus-visible states', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page.getByRole('button', { name: 'Dashboard' })).toBeVisible();

  await expect(page).toHaveScreenshot('navigation-desktop-default.png', { fullPage: true });

  const dashboardButton = page.getByRole('button', { name: 'Dashboard' });
  for (let index = 0; index < 24; index += 1) {
    await page.keyboard.press('Tab');
    const hasFocusVisible = await dashboardButton.evaluate((node) =>
      node.classList.contains('Mui-focusVisible'),
    );
    if (hasFocusVisible) {
      break;
    }
  }

  await expect(page).toHaveScreenshot('navigation-desktop-focus-visible.png', { fullPage: true });
});

test('captures mobile drawer selected state', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/jobs');

  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await expect(page.getByRole('button', { name: 'Jobs' })).toBeVisible();

  await expect(page).toHaveScreenshot('navigation-mobile-drawer-selected.png', { fullPage: true });
});

test('captures Build Resume default, selected, and disabled states', async ({ page }) => {
  await page.goto('/resumes/build');
  await expect(page.getByRole('button', { name: 'Back' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Back' })).toBeDisabled();

  await expect(page).toHaveScreenshot('build-resume-default-disabled.png', { fullPage: true });

  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('heading', { name: 'Organize Sections' })).toBeVisible();

  await expect(page).toHaveScreenshot('build-resume-step-selected.png', { fullPage: true });

  await page
    .getByRole('button', { name: 'Hide Acme Corp Senior Engineer', exact: true })
    .click();

  await expect(page).toHaveScreenshot('build-resume-work-history-hidden-disabled.png', { fullPage: true });
});
