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
          {
            id: 'job-2',
            company: 'Globex',
            title: 'Staff Engineer',
            source: 'manual',
            userId: 'user-1',
            createdAt: '2024-01-01T00:00:00.000Z',
            updatedAt: '2024-01-01T00:00:00.000Z',
          },
        ],
      });
      return;
    }

    if (path === '/bullets' && method === 'GET') {
      await fulfillJson(route, { body: [] });
      return;
    }

    if (path === '/bullets' && method === 'POST') {
      await fulfillJson(route, {
        status: 201,
        body: {
          id: 'created-bullet-id',
          text: 'Shipped high-impact cross-team platform improvement.',
          strength: 4,
          userId: 'user-1',
          tags: [{ id: 'tag-1', name: 'impact' }],
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      });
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
              {
                id: 'wh-bullet-1',
                text: 'Led migration',
                strength: 5,
              },
              {
                id: 'created-bullet-id',
                text: 'Shipped high-impact cross-team platform improvement.',
                strength: 4,
              },
            ],
          },
        ],
      });
      return;
    }

    if (method === 'POST' && /^\/work-history\/[^/]+\/bullets\/[^/]+$/.test(path)) {
      await fulfillJson(route, { status: 201, body: {} });
      return;
    }

    if (['/projects', '/skills', '/education', '/training', '/applications'].includes(path)) {
      await fulfillJson(route, { body: [] });
      return;
    }

    await fulfillJson(route, { status: 404, body: { message: `No mock for ${method} ${path}` } });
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

test('captures in-flow create trigger and modal states without route changes', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/resumes/build');

  await expect(page.getByRole('heading', { name: 'Select Content' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add New Bullet' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Back' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Next' })).toBeEnabled();
  await expect(page).toHaveURL(/\/resumes\/build$/);

  await expect(page).toHaveScreenshot('phase32-inline-create-trigger-desktop.png', { fullPage: true });

  await page.getByRole('button', { name: 'Add New Bullet' }).click();

  await expect(page.getByRole('dialog', { name: 'Add New Bullet' })).toBeVisible();
  await expect(page.locator('.workflow-footer-back')).toBeDisabled();
  await expect(page.locator('.workflow-footer-next')).toBeDisabled();
  await expect(page).toHaveURL(/\/resumes\/build$/);

  await expect(page).toHaveScreenshot('phase32-inline-create-modal-desktop.png', { fullPage: true });
});

test('captures post-create highlighted bullet context and route continuity', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/resumes/build');

  await page.getByRole('button', { name: 'Add New Bullet' }).click();
  const createDialog = page.getByRole('dialog', { name: 'Add New Bullet' });
  await expect(createDialog).toBeVisible();

  await createDialog
    .getByRole('textbox', { name: 'Bullet Text' })
    .fill('Shipped high-impact cross-team platform improvement.');
  await createDialog.getByRole('button', { name: 'Open' }).click();
  await expect(page.getByRole('option', { name: 'Acme Corp - Senior Engineer' })).toBeVisible();
  await page.getByRole('option', { name: 'Acme Corp - Senior Engineer' }).click();
  await expect(createDialog.getByText('Acme Corp - Senior Engineer')).toBeVisible();
  await createDialog.getByRole('button', { name: 'Create' }).click();

  await expect(page.getByRole('dialog', { name: 'Add New Bullet' })).not.toBeVisible();
  await expect(page.locator('.work-history-selector-bullet-highlight')).toBeVisible();
  await expect(page.getByText('Shipped high-impact cross-team platform improvement.')).toBeVisible();
  await expect(page).toHaveURL(/\/resumes\/build$/);

  await expect(page).toHaveScreenshot('phase32-inline-create-post-create-highlight-mobile.png', {
    fullPage: true,
  });
});
