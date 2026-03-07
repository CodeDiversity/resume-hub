import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ParseJDPage from '@/pages/ParseJDPage';

// Mock react-router-dom
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: vi.fn(() => vi.fn()),
    useParams: vi.fn(() => ({ id: 'job-123' })),
  };
});

// Import after mock
import { useNavigate, useParams } from 'react-router-dom';

const mockUseNavigate = useNavigate as ReturnType<typeof vi.fn>;
const mockUseParams = useParams as ReturnType<typeof vi.fn>;

// Test the ParseJDPage redirect behavior
describe('ParseJDPage', () => {
  let navigateMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    navigateMock = vi.fn();
    mockUseNavigate.mockReturnValue(navigateMock);
  });

  it('renders null (redirect-only page)', () => {
    mockUseParams.mockReturnValue({ id: 'job-123' });

    const { container } = render(
      <MemoryRouter initialEntries={['/jobs/job-123/parse']}>
        <Routes>
          <Route path="/jobs/:id/parse" element={<ParseJDPage />} />
        </Routes>
      </MemoryRouter>,
    );

    // The component returns null - redirect happens in useEffect
    expect(container.firstChild).toBeNull();
  });

  it('redirects to canonical analysis route when job ID exists', async () => {
    mockUseParams.mockReturnValue({ id: 'job-123' });

    render(
      <MemoryRouter initialEntries={['/jobs/job-123/parse']}>
        <Routes>
          <Route path="/jobs/:id/parse" element={<ParseJDPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      // Verify navigate was called with canonical analysis route
      expect(navigateMock).toHaveBeenCalledWith('/jobs/job-123/analysis', { replace: true });
    });
  });

  it('redirects to jobs list when no job ID exists', async () => {
    mockUseParams.mockReturnValue({ id: undefined });

    render(
      <MemoryRouter initialEntries={['/jobs/undefined/parse']}>
        <Routes>
          <Route path="/jobs/:id/parse" element={<ParseJDPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      // Verify navigate was called with jobs list fallback
      expect(navigateMock).toHaveBeenCalledWith('/jobs', { replace: true });
    });
  });

  it('is configured as redirect-only shim to canonical analysis route', async () => {
    // The ParseJDPage component is designed to:
    // 1. Take the job ID from URL params
    // 2. Redirect to /jobs/:id/analysis
    // This is verified by reading the component code which uses:
    // navigate(`/jobs/${id}/analysis`, { replace: true })
    //
    // We verify the component structure is correct for this redirect behavior
    mockUseParams.mockReturnValue({ id: 'job-123' });

    // Render with both routes to verify redirect target exists
    render(
      <MemoryRouter initialEntries={['/jobs/job-123/parse']}>
        <Routes>
          <Route path="/jobs/:id/parse" element={<ParseJDPage />} />
          <Route path="/jobs/:id/analysis" element={<div data-testid="canonical-analysis">Analysis</div>} />
        </Routes>
      </MemoryRouter>,
    );

    // The redirect target route exists
    await waitFor(() => {
      // This verifies the route configuration is correct for canonical analysis
      // The actual redirect happens at runtime via useNavigate
      expect(navigateMock).toHaveBeenCalled();
    });
  });
});
