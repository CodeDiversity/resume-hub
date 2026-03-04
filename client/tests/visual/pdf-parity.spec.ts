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
      await fulfillJson(route, {
        body: [
          {
            id: 'bullet-1',
            text: 'Led high-impact architectural redesign improving performance by 40%.',
            strength: 5,
            userId: 'user-1',
            createdAt: '2024-01-01T00:00:00.000Z',
            updatedAt: '2024-01-01T00:00:00.000Z',
          },
        ],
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
            bullets: [
              {
                id: 'bullet-1',
                text: 'Led high-impact architectural redesign improving performance by 40%.',
                strength: 5,
              },
            ],
          },
        ],
      });
      return;
    }

    if (path === '/resumes' && method === 'POST') {
      await fulfillJson(route, {
        status: 201,
        body: { id: 'resume-1', name: 'Standard Resume', jobId: 'job-1' },
      });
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

test('captures Resume Preview and Next Steps alert parity', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/resumes/build');

  // Step 1: Select Content (Initial)
  await expect(page.getByRole('heading', { name: 'Select Content' })).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();

  // Step 2: Organize Sections
  await expect(page.getByRole('heading', { name: 'Organize Sections' })).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();

  // Step 3: Review & Export
  await expect(page.getByRole('heading', { name: 'Review & Export' })).toBeVisible();
  await expect(page).toHaveScreenshot('phase33-review-export-initial.png', { fullPage: true });

  // Open Preview
  await page.getByRole('button', { name: 'Preview Resume' }).click();
  const previewModal = page.getByRole('dialog', { name: 'Resume Preview' });
  await expect(previewModal).toBeVisible();
  
  // Wait for React-PDF/canvas to settle if needed, but here it's ResumePreview (HTML)
  await expect(previewModal).toHaveScreenshot('phase33-resume-preview-html.png');
  
  await page.keyboard.press('Escape');
  await expect(previewModal).not.toBeVisible();

  // Export Resume (triggers mock download and shows Next Steps alert)
  await page.getByRole('button', { name: 'Export Resume' }).click();

  // Confirm Next Steps alert appears
  await expect(page.getByText('Resume Exported Successfully!')).toBeVisible();
  await expect(page.getByText('Check your downloads folder for the PDF file.')).toBeVisible();
  await expect(page.getByText('Apply for the target job using this tailored version.')).toBeVisible();
  
  await expect(page).toHaveScreenshot('phase33-export-success-next-steps.png', { fullPage: true });
});
