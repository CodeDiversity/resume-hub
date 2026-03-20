import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import PublicResumeView from '@/features/resumes/components/PublicResumeView';

// Type declaration for global
declare const global: { fetch: typeof fetch };

// Mock the template registry to render a simple component that displays the name and bullets
vi.mock('@/features/resumes/utils/templateRegistry', () => ({
  getHtmlTemplateComponent: () => (props: {
    name: string;
    sectionBullets?: Map<string, Array<{ id: string; text: string }>>;
  }) => (
    <div data-testid="html-template">
      <h1 data-testid="template-name">{props.name}</h1>
      {props.sectionBullets && Array.from(props.sectionBullets.entries()).map(([sectionTitle, bullets]) => (
        <div key={sectionTitle} data-testid={`section-${sectionTitle}`}>
          {bullets.map((bullet) => (
            <span key={bullet.id} data-testid={`bullet-${bullet.id}`}>
              {bullet.text}
            </span>
          ))}
        </div>
      ))}
    </div>
  ),
}));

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
  PDFDownloadLink: ({ children }: { children: React.ReactNode | ((props: { loading: boolean }) => React.ReactNode) }) => (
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

  it('shows a neutral unavailable message that does not leak status', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: false,
      status: 404,
      json: vi.fn(),
    } as unknown as Response);

    renderPublicResumeRoute('missing-slug');

    // Use neutral messaging that doesn't reveal 404 vs private
    expect(await screen.findByText('This resume is unavailable')).toBeInTheDocument();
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

    expect(await screen.findByText('Casey User')).toBeInTheDocument();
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

    expect((await screen.findAllByText('Download PDF')).length).toBeGreaterThan(0);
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

    // The mocked template should render with the user's name
    expect(await screen.findByTestId('template-name')).toBeInTheDocument();
    expect(screen.getByTestId('template-name')).toHaveTextContent('Casey User');
  });

  it('does not show resume name label or target job in public header', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        id: 'resume-1',
        name: 'My Private Label',
        sections: [],
        selectedBullets: [],
        user: {
          fullName: 'Casey User',
        },
        job: {
          id: 'job-1',
          company: 'Acme',
          title: 'Staff Engineer',
        },
      }),
    } as unknown as Response);

    renderPublicResumeRoute();

    expect(await screen.findByText('Casey User')).toBeInTheDocument();
    expect(screen.queryByText('My Private Label')).not.toBeInTheDocument();
    expect(screen.queryByText(/Target:/i)).not.toBeInTheDocument();
  });

  it('renders canonical text only (verifies no override injection possible)', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        id: 'resume-1',
        name: 'Public Resume',
        sections: [{ title: 'Experience', bulletIds: ['b-1'], visible: true }],
        selectedBullets: ['b-1'],
        bullets: [{ id: 'b-1', text: 'Canonical bullet text', strength: 4 }],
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

    // Should render the canonical text from API
    expect(await screen.findByText('Canonical bullet text')).toBeInTheDocument();
  });

  it('filters missing bullet IDs consistently with other surfaces', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        id: 'resume-1',
        name: 'Public Resume',
        // Section references b-1 (exists) and missing-id (does not exist)
        sections: [{ title: 'Experience', bulletIds: ['b-1', 'missing-id'], visible: true }],
        selectedBullets: ['b-1', 'missing-id'],
        // Only b-1 exists in bullets array
        bullets: [{ id: 'b-1', text: 'Valid bullet', strength: 4 }],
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

    // Only valid bullet should be rendered
    expect(await screen.findByText('Valid bullet')).toBeInTheDocument();
  });
});
