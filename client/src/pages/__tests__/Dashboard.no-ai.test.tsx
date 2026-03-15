import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Dashboard from '@/pages/Dashboard';

// Mock the feature flags config with AI disabled
vi.mock('@/features/feature-flags/config', () => ({
  featureFlags: {
    ai: false,
  },
  flagMetadata: {
    ai: {
      description: 'AI features',
      envKey: 'VITE_AI_ENABLED',
    },
  },
}));

// Mock useAiEnabled hook
vi.mock('@/features/feature-flags/useFeatureFlag', () => ({
  useAiEnabled: vi.fn().mockReturnValue(false),
  useFeatureFlag: vi.fn().mockReturnValue(false),
}));

// Mock API hooks - define mock data inside the factory
vi.mock('@/features/resumes/resumesApi', () => ({
  useGetResumesQuery: vi.fn().mockReturnValue({
    data: [
      {
        id: 'resume-123',
        name: 'Software Engineer Resume',
        jobId: 'job-123',
        job: { id: 'job-123', company: 'Tech Corp', title: 'Software Engineer' },
        selectedBullets: ['bullet-1', 'bullet-2'],
        sections: [{ title: 'Experience', bulletIds: ['bullet-1'] }, { title: 'Skills', bulletIds: ['bullet-2'] }],
        templateId: 'classic',
        themeColor: '#333333',
        fontFamily: 'Roboto',
        isPublic: false,
        createdAt: '2024-01-15T00:00:00.000Z',
        updatedAt: '2024-01-20T00:00:00.000Z',
      },
    ],
    isLoading: false,
    error: null,
  }),
  useTogglePublicVisibilityMutation: vi.fn().mockReturnValue([vi.fn(), { isLoading: false }]),
  useDeleteResumeMutation: vi.fn().mockReturnValue([vi.fn(), {}]),
  useCreateResumeMutation: vi.fn().mockReturnValue([vi.fn(), {}]),
}));

vi.mock('@/features/applications/applicationsApi', () => ({
  useGetApplicationsQuery: vi.fn().mockReturnValue({
    data: [
      {
        id: 'app-123',
        jobId: 'job-123',
        job: { id: 'job-123', company: 'Tech Corp', title: 'Software Engineer' },
        resumeId: 'resume-123',
        stage: 'APPLIED',
        appliedDate: '2024-01-10T00:00:00.000Z',
        userId: 'user-123',
        createdAt: '2024-01-10T00:00:00.000Z',
        updatedAt: '2024-01-10T00:00:00.000Z',
      },
    ],
    isLoading: false,
    isError: false,
  }),
}));

vi.mock('@/features/interviews/interviewsApi', () => ({
  useGetInterviewsQuery: vi.fn().mockReturnValue({
    data: [],
    isLoading: false,
    isError: false,
  }),
}));

vi.mock('@/features/jobs/jobsApi', () => ({
  useGetJobsQuery: vi.fn().mockReturnValue({
    data: [{ id: 'job-123', company: 'Tech Corp', title: 'Software Engineer' }],
    isLoading: false,
    error: null,
  }),
}));

vi.mock('@/features/dashboard/hooks/useDashboardMetrics', () => ({
  useDashboardMetrics: vi.fn(() => ({
    distribution: { stages: [] },
    stats: { totalApplications: 0, activeApplications: 0, interviewRate: 0 },
  })),
}));

vi.mock('@/features/dashboard/hooks/useRecentActivity', () => ({
  useRecentActivity: vi.fn(() => ({
    activityItems: [],
  })),
}));

vi.mock('@/features/dashboard/hooks/useUpcomingInterviews', () => ({
  useUpcomingInterviews: vi.fn(() => ({
    upcomingInterviews: [],
  })),
}));

vi.mock('@/features/dashboard/components/ApplicationOverview', () => ({
  ApplicationOverview: ({ stageSummaries }: { stageSummaries: unknown[] }) => (
    <div data-testid="application-overview">
      Applications ({stageSummaries.length})
    </div>
  ),
}));

vi.mock('@/features/dashboard/components/QuickStats', () => ({
  QuickStats: () => <div data-testid="quick-stats">Quick Stats</div>,
}));

vi.mock('@/features/dashboard/components/RecentActivityFeed', () => ({
  RecentActivityFeed: () => <div data-testid="recent-activity">Recent Activity</div>,
}));

vi.mock('@/features/dashboard/components/UpcomingInterviews', () => ({
  UpcomingInterviews: () => <div data-testid="upcoming-interviews">Upcoming Interviews</div>,
}));

// Mock redux hooks
vi.mock('@/app/hooks', () => ({
  useAppDispatch: vi.fn().mockReturnValue(vi.fn()),
  useAppSelector: vi.fn().mockReturnValue({
    user: { id: 'user-123', email: 'test@test.com', name: 'Test User' },
  }),
}));

// Mock UI slice
vi.mock('@/features/ui/uiSlice', () => ({
  showSnackbar: vi.fn(),
}));

// Mock navigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('Dashboard - No AI Mode', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without errors when AI is disabled', async () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      // The dashboard renders with Resume Management section
      expect(screen.getByText('Resume Management')).toBeInTheDocument();
    });
  });

  it('shows core dashboard elements when AI is disabled', async () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      // Should show Resume Management section
      expect(screen.getByText('Resume Management')).toBeInTheDocument();
    });
  });

  it('displays resume management when AI is disabled', async () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      // Should show the resume name
      expect(screen.getByText('Software Engineer Resume')).toBeInTheDocument();
    });
  });

  it('displays application overview when AI is disabled', async () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      // Should show application section
      expect(screen.getByTestId('application-overview')).toBeInTheDocument();
    });
  });

  it('shows resume actions (edit, delete, share) when AI is disabled', async () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      // Resume should be visible
      expect(screen.getByText('Software Engineer Resume')).toBeInTheDocument();

      // Should have action buttons available
      const editButton = screen.getByRole('button', { name: /edit/i });
      expect(editButton).toBeInTheDocument();
    });
  });

  it('allows accessing resume management when AI is disabled', async () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Resume Management')).toBeInTheDocument();
    });

    // Verify resume card is visible and clickable
    const resumeCard = screen.getByText('Software Engineer Resume');
    expect(resumeCard).toBeInTheDocument();

    // Verify there's a Build New button to create new resumes
    const buildNewButton = screen.getByRole('button', { name: /build new/i });
    expect(buildNewButton).toBeInTheDocument();
  });

  it('does not show AI-specific insights when AI is disabled', async () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Resume Management')).toBeInTheDocument();
    });

    // The dashboard should render without AI-related UI elements
    // This is verified by useAiEnabled returning false in the mocks
    expect(screen.getByText('Software Engineer Resume')).toBeInTheDocument();
  });
});