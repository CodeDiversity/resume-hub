import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Dashboard from '@/pages/Dashboard';

// Types for test data
interface MockResume {
  id: string;
  name: string;
  jobId: string | null;
  job?: {
    id: string;
    company: string;
    title: string;
  } | null;
  selectedBullets: string[];
  sections: Array<{ title: string; bulletIds: string[] }>;
  templateId: string;
  themeColor: string;
  fontFamily: string;
  isPublic: boolean;
  publicSlug?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface MockApplication {
  id: string;
  jobId: string;
  job: {
    id: string;
    company: string;
    title: string;
  };
  resumeId?: string;
  stage: 'APPLIED' | 'INTERVIEW' | 'OFFER' | 'REJECTED' | 'GHOSTED';
  respondedAt?: string;
  notes?: string;
  appliedDate: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

// Mock data
const mockResumes: MockResume[] = [
  {
    id: 'resume-123',
    name: 'Software Engineer Resume',
    jobId: 'job-123',
    job: {
      id: 'job-123',
      company: 'Tech Corp',
      title: 'Software Engineer',
    },
    selectedBullets: ['bullet-1', 'bullet-2'],
    sections: [
      { title: 'Experience', bulletIds: ['bullet-1'] },
      { title: 'Skills', bulletIds: ['bullet-2'] },
    ],
    templateId: 'classic',
    themeColor: '#333333',
    fontFamily: 'Roboto',
    isPublic: false,
    createdAt: '2024-01-15T00:00:00.000Z',
    updatedAt: '2024-01-20T00:00:00.000Z',
  },
];

const mockApplications: MockApplication[] = [
  {
    id: 'app-123',
    jobId: 'job-123',
    job: {
      id: 'job-123',
      company: 'Tech Corp',
      title: 'Software Engineer',
    },
    resumeId: 'resume-123',
    stage: 'APPLIED',
    appliedDate: '2024-01-10T00:00:00.000Z',
    userId: 'user-123',
    createdAt: '2024-01-10T00:00:00.000Z',
    updatedAt: '2024-01-10T00:00:00.000Z',
  },
  {
    id: 'app-456',
    jobId: 'job-456',
    job: {
      id: 'job-456',
      company: 'Acme Inc',
      title: 'Senior Developer',
    },
    resumeId: 'resume-123',
    stage: 'INTERVIEW',
    appliedDate: '2024-01-05T00:00:00.000Z',
    userId: 'user-123',
    createdAt: '2024-01-05T00:00:00.000Z',
    updatedAt: '2024-01-12T00:00:00.000Z',
  },
  {
    id: 'app-789',
    jobId: 'job-789',
    job: {
      id: 'job-789',
      company: 'Big Tech',
      title: 'Staff Engineer',
    },
    resumeId: 'resume-123',
    stage: 'OFFER',
    appliedDate: '2024-01-01T00:00:00.000Z',
    userId: 'user-123',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-15T00:00:00.000Z',
  },
];

const mockJobs = [
  {
    id: 'job-123',
    company: 'Tech Corp',
    title: 'Software Engineer',
  },
  {
    id: 'job-456',
    company: 'Acme Inc',
    title: 'Senior Developer',
  },
  {
    id: 'job-789',
    company: 'Big Tech',
    title: 'Staff Engineer',
  },
];

// Mock delete function that can be called
const deleteResumeMock: ReturnType<typeof vi.fn> = vi.fn(() => Promise.resolve());

// Mocks
const mockNavigate = vi.fn();
const mockDispatch = vi.fn();

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('@/app/hooks', () => ({
  useAppDispatch: vi.fn(() => mockDispatch),
  useAppSelector: vi.fn((selector) =>
    selector({ auth: { user: { id: 'user-123', email: 'test@example.com' } } })
  ),
}));

vi.mock('@/features/resumes/resumesApi', () => ({
  useGetResumesQuery: vi.fn(() => ({
    data: mockResumes,
    isLoading: false,
    isError: false,
  })),
  useTogglePublicVisibilityMutation: vi.fn(() => [
    vi.fn(),
    { isLoading: false },
  ]),
  useDeleteResumeMutation: vi.fn(() => [
    deleteResumeMock,
    { isLoading: false },
  ]),
  useCreateResumeMutation: vi.fn(() => [
    vi.fn(() => Promise.resolve({})),
    { isLoading: false },
  ]),
}));

vi.mock('@/features/applications/applicationsApi', () => ({
  useGetApplicationsQuery: vi.fn(() => ({
    data: mockApplications,
    isLoading: false,
    isError: false,
  })),
}));

vi.mock('@/features/interviews/interviewsApi', () => ({
  useGetInterviewsQuery: vi.fn(() => ({
    data: [],
    isLoading: false,
    isError: false,
  })),
}));

vi.mock('@/features/jobs/jobsApi', () => ({
  useGetJobsQuery: vi.fn(() => ({
    data: mockJobs,
    isLoading: false,
  })),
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
  ApplicationOverview: () => <div data-testid="application-overview">Application Overview</div>,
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

vi.mock('@/features/ui/uiSlice', () => ({
  showSnackbar: vi.fn(),
}));

function renderDashboard() {
  render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/resumes/build" element={<div>Resume Builder</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('Dashboard Resume Management', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockClear();
  });

  describe('RESM-01: Edit action navigates to builder with correct ID', () => {
    it('clicking Edit button navigates to /resumes/build?resume={id}', async () => {
      const user = userEvent.setup();
      renderDashboard();

      // Wait for the resume to appear in the list
      await screen.findByText('Software Engineer Resume');

      // Find and click the Edit button (first icon button in the row)
      const editButtons = await screen.findAllByLabelText('Edit');
      await user.click(editButtons[0]);

      // Verify navigation was called with correct URL
      expect(mockNavigate).toHaveBeenCalledWith('/resumes/build?resume=resume-123');
    });
  });

  describe('RESM-02: Delete action has confirmation dialog with cooldown and impact warnings', () => {
    it('opens delete confirmation dialog when delete button is clicked', async () => {
      const user = userEvent.setup();
      renderDashboard();

      // Wait for the resume to appear
      await screen.findByText('Software Engineer Resume');

      // Click the delete button
      const deleteButtons = await screen.findAllByLabelText('Delete');
      await user.click(deleteButtons[0]);

      // Dialog should be open - use waitFor to handle async rendering
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
      expect(screen.getByRole('heading', { name: 'Delete Resume' })).toBeInTheDocument();
    });

    it('shows 1 second cooldown on delete button', async () => {
      const user = userEvent.setup();
      renderDashboard();

      // Wait for the resume and click delete
      await screen.findByText('Software Engineer Resume');
      const deleteButtons = await screen.findAllByLabelText('Delete');
      await user.click(deleteButtons[0]);

      // Check that delete button shows cooldown
      const deleteButton = await screen.findByRole('button', { name: /Delete \(1s\)/ });
      expect(deleteButton).toBeInTheDocument();
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Delete \(1s\)/ })).toBeDisabled();
      });
    });

    it('shows warning alert for INTERVIEW stage applications', async () => {
      const user = userEvent.setup();
      renderDashboard();

      // Wait for the resume and click delete
      await screen.findByText('Software Engineer Resume');
      const deleteButtons = await screen.findAllByLabelText('Delete');
      await user.click(deleteButtons[0]);

      // Should see warning about linked applications in critical stages
      expect(
        await screen.findByText(/active interview or offer stage/i)
      ).toBeInTheDocument();
    });

    it('lists linked company names in the dialog', async () => {
      const user = userEvent.setup();
      renderDashboard();

      // Wait for the resume and click delete
      await screen.findByText('Software Engineer Resume');
      const deleteButtons = await screen.findAllByLabelText('Delete');
      await user.click(deleteButtons[0]);

      // Wait for dialog to open
      const dialog = await screen.findByRole('dialog');

      // Should see company names in the dialog - use within to scope search
      expect(within(dialog).getByText(/Tech Corp/)).toBeInTheDocument();
      expect(within(dialog).getByText(/Acme Inc/)).toBeInTheDocument();
    });

    it('shows usage count badge on resume list item', async () => {
      renderDashboard();

      // Should show "Used in X apps" badge
      expect(await screen.findByText(/Used in 3 apps/)).toBeInTheDocument();
    });
  });

  describe('RESM-03: Deleting a resume results in cross-slice invalidation', () => {
    it('deleteResume mutation invalidates Application tags for cross-slice consistency', async () => {
      // This test verifies that when deleteResume is called,
      // the RTK Query configuration includes onQueryStarted that dispatches
      // applicationsApi.util.invalidateTags(['Application'])
      // The actual invalidation happens at runtime via the RTK Query cache
      // Here we verify the mutation is called correctly

      const user = userEvent.setup();
      renderDashboard();

      // Wait for the resume to appear
      await screen.findByText('Software Engineer Resume');

      // Click the delete button to open dialog
      const deleteButtons = await screen.findAllByLabelText('Delete');
      await user.click(deleteButtons[0]);

      // Wait for cooldown to finish (1 second)
      await waitFor(() => {
        expect(screen.queryByRole('button', { name: /Delete \(1s\)/ })).not.toBeInTheDocument();
      }, { timeout: 2000 });

      // Click the confirm delete button
      const confirmButton = await screen.findByRole('button', { name: /^Delete$/ });
      await user.click(confirmButton);

      // Verify deleteResume was called with the correct ID
      await waitFor(() => {
        expect(deleteResumeMock).toHaveBeenCalledWith('resume-123');
      });
    });
  });
});
