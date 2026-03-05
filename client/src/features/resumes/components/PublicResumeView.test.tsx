import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import PublicResumeView from '@/features/resumes/components/PublicResumeView';

vi.mock('@react-pdf/renderer', () => ({
  Document: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Page: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Text: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  View: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  StyleSheet: {
    create: <T extends object>(styles: T) => styles,
  },
  Font: {
    register: vi.fn(),
  },
  PDFDownloadLink: ({ children }: { children: React.ReactNode }) => (
    <button type="button">{typeof children === 'function' ? children({ loading: false }) : children}</button>
  ),
}));

function renderPublicResumeRoute(slug = 'demo-slug') {
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[`/public/resumes/${slug}`]}>
        <Routes>
          <Route path="/public/resumes/:slug" element={<PublicResumeView />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>,
  );
}

describe('PublicResumeView', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('shows a friendly 404 message when the resume does not exist', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: false,
      status: 404,
      json: vi.fn(),
    } as unknown as Response);

    renderPublicResumeRoute('missing-slug');

    expect(await screen.findByText('Resume Not Found or Private')).toBeInTheDocument();
  });

  it('injects noindex robots tag for public resume pages', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        id: 'resume-1',
        name: 'Public Resume',
        sections: [],
        selectedBullets: [],
        user: {
          fullName: 'Casey User',
        },
      }),
    } as unknown as Response);

    renderPublicResumeRoute();

    await waitFor(() => {
      expect(document.querySelector('meta[name="robots"]')).toBeInTheDocument();
    });
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, nofollow',
    );
  });

  it('renders successfully when all PII fields are missing and hides contact section', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        id: 'resume-1',
        name: 'Public Resume',
        sections: [],
        selectedBullets: [],
        user: {
          fullName: 'Casey User',
          email: undefined,
          phone: undefined,
          address: undefined,
        },
      }),
    } as unknown as Response);

    renderPublicResumeRoute();

    expect(await screen.findByText('Public Resume')).toBeInTheDocument();
    expect(screen.queryByTestId('public-contact-section')).not.toBeInTheDocument();
  });

  it('shows a download action for the public PDF', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        id: 'resume-1',
        name: 'Public Resume',
        sections: [],
        selectedBullets: [],
        user: {
          fullName: 'Casey User',
        },
      }),
    } as unknown as Response);

    renderPublicResumeRoute();

    expect(await screen.findByRole('button', { name: 'Download Public Resume PDF' })).toBeInTheDocument();
  });

  it('renders section content for selected bullets in public view', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        id: 'resume-1',
        name: 'Public Resume',
        sections: [{ title: 'Experience', bulletIds: ['b-1'], visible: true }],
        selectedBullets: ['b-1'],
        bullets: [{ id: 'b-1', text: 'Shipped feature parity', strength: 4 }],
        workHistory: [],
        projects: [],
        skills: [],
        education: [],
        training: [],
        user: {
          fullName: 'Casey User',
        },
      }),
    } as unknown as Response);

    renderPublicResumeRoute();

    expect(await screen.findByText('Experience')).toBeInTheDocument();
    expect(screen.getByText('• Shipped feature parity')).toBeInTheDocument();
  });
});
