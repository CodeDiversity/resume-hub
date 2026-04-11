import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import QuickSetupShell from '../QuickSetupShell';
import builderReducer from '@/features/resumes/redux/builderSlice';
import type { ResumeBuilderDraft } from '@/features/resumes/components/build-resume/types';

// Mock getProfile
const mockGetProfile = vi.fn();
vi.mock('@/services/profile', () => ({
  getProfile: () => mockGetProfile(),
}));

// Mock useGetJobsQuery
const mockUseGetJobsQuery = vi.fn();
vi.mock('@/features/jobs/jobsApi', () => ({
  useGetJobsQuery: () => mockUseGetJobsQuery(),
}));

// Mock useGetSkillsQuery
const mockUseGetSkillsQuery = vi.fn();
vi.mock('@/features/skills/skillsApi', () => ({
  useGetSkillsQuery: () => mockUseGetSkillsQuery(),
}));

// Mock getProjects
const mockGetProjects = vi.fn();
vi.mock('@/services/projects', () => ({
  getProjects: () => mockGetProjects(),
}));

// Mock getWorkHistoryList
const mockGetWorkHistoryList = vi.fn();
vi.mock('@/services/workHistory', () => ({
  getWorkHistoryList: () => mockGetWorkHistoryList(),
}));

// Mock useResumeBuilderDraft
const mockSetDraft = vi.fn();
const mockSetStep = vi.fn();
const mockSetSelectedSkillIds = vi.fn();
const mockSetSelectedProjectIds = vi.fn();
const mockSetWorkHistoryBulletIds = vi.fn();
const mockUpdateCoverLetterDraft = vi.fn();
const mockActions = {
  setDraft: mockSetDraft,
  setStep: mockSetStep,
  setSelectedSkillIds: mockSetSelectedSkillIds,
  setSelectedProjectIds: mockSetSelectedProjectIds,
  setWorkHistoryBulletIds: mockSetWorkHistoryBulletIds,
  updateCoverLetterDraft: mockUpdateCoverLetterDraft,
};
vi.mock('@/features/resumes/hooks/useResumeBuilderDraft', () => ({
  useResumeBuilderDraft: vi.fn(() => ({
    draft: {
      selections: {
        skillIds: [],
        projectIds: [],
        workHistoryBulletIds: [],
      },
    },
    actions: mockActions,
  })),
}));

// Mock SectionCards with interactive toggles for Redux sync testing
// These mocks use the hook directly to call Redux actions
vi.mock('@/features/resumes/components/build-resume/SectionCards/SkillsCard', () => {
  const { useState } = require('react');
  // Import the mock action from the outer scope
  return {
    default: () => {
      const [enabled, setEnabled] = useState(true);
      return (
        <div data-testid="skills-card">
          <span>Skills</span>
          <button
            data-testid="skills-toggle"
            onClick={async () => {
              const newState = !enabled;
              setEnabled(newState);
              // Dynamically import to get the mocked hook's action
              const { useResumeBuilderDraft } = await import('@/features/resumes/hooks/useResumeBuilderDraft');
              const { actions } = useResumeBuilderDraft(undefined);
              actions.setSelectedSkillIds(newState ? ['skill-1'] : []);
            }}
          >
            Toggle Skills ({enabled ? 'ON' : 'OFF'})
          </button>
        </div>
      );
    },
  };
});

vi.mock('@/features/resumes/components/build-resume/SectionCards/ProjectsCard', () => {
  const { useState } = require('react');
  return {
    default: () => {
      const [enabled, setEnabled] = useState(true);
      return (
        <div data-testid="projects-card">
          <span>Projects</span>
          <button
            data-testid="projects-toggle"
            onClick={async () => {
              const newState = !enabled;
              setEnabled(newState);
              const { useResumeBuilderDraft } = await import('@/features/resumes/hooks/useResumeBuilderDraft');
              const { actions } = useResumeBuilderDraft(undefined);
              actions.setSelectedProjectIds(newState ? ['proj-1'] : []);
            }}
          >
            Toggle Projects ({enabled ? 'ON' : 'OFF'})
          </button>
        </div>
      );
    },
  };
});

vi.mock('@/features/resumes/components/build-resume/SectionCards/WorkHistoryCard', () => {
  const { useState } = require('react');
  return {
    default: () => {
      const [enabled, setEnabled] = useState(true);
      return (
        <div data-testid="workhistory-card">
          <span>Work History</span>
          <button
            data-testid="workhistory-toggle"
            onClick={async () => {
              const newState = !enabled;
              setEnabled(newState);
              const { useResumeBuilderDraft } = await import('@/features/resumes/hooks/useResumeBuilderDraft');
              const { actions } = useResumeBuilderDraft(undefined);
              actions.setWorkHistoryBulletIds(newState ? ['bullet-1'] : []);
            }}
          >
            Toggle Work History ({enabled ? 'ON' : 'OFF'})
          </button>
        </div>
      );
    },
  };
});

vi.mock('@/features/resumes/components/build-resume/SectionCards/CoverLetterCard', () => {
  const { useState } = require('react');
  return {
    default: ({
      onModeChange,
    }: {
      onToggle?: (enabled: boolean) => void;
      onModeChange: (mode: 'auto-pilot' | 'manual') => void;
    }) => {
      const [enabled, setEnabled] = useState(false);
      return (
        <div data-testid="coverletter-card">
          <span>Cover Letter</span>
          <button
            data-testid="coverletter-toggle"
            onClick={async () => {
              const newState = !enabled;
              setEnabled(newState);
              const { useResumeBuilderDraft } = await import('@/features/resumes/hooks/useResumeBuilderDraft');
              const { actions } = useResumeBuilderDraft(undefined);
              actions.updateCoverLetterDraft({ enabled: newState });
            }}
          >
            Toggle Cover Letter ({enabled ? 'ON' : 'OFF'})
          </button>
          {enabled && (
            <div data-testid="coverletter-radios">
              <button
                data-testid="coverletter-auto"
                onClick={() => onModeChange('auto-pilot')}
              >
                Auto-Pilot
              </button>
              <button
                data-testid="coverletter-manual"
                onClick={() => onModeChange('manual')}
              >
                Manual
              </button>
            </div>
          )}
        </div>
      );
    },
  };
});

const mockJobs = [
  { id: 'job-1', title: 'Frontend Engineer', company: 'Acme Corp' },
  { id: 'job-2', title: 'Backend Engineer', company: 'Beta Inc' },
];

const createTestStore = () =>
  configureStore({
    reducer: {
      builder: builderReducer,
    },
  });

const renderWithProviders = (ui: React.ReactElement) => {
  const store = createTestStore();
  return render(
    <Provider store={store}>
      <MemoryRouter>{ui}</MemoryRouter>
    </Provider>,
  );
};

describe('QuickSetupShell', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Default mock: return jobs
    mockUseGetJobsQuery.mockReturnValue({
      data: mockJobs,
      isLoading: false,
    });
    // Default mock: return empty skills
    mockUseGetSkillsQuery.mockReturnValue({
      data: [],
      isLoading: false,
    });
    // Default mock: return empty projects
    mockGetProjects.mockResolvedValue([]);
    // Default mock: return empty work history
    mockGetWorkHistoryList.mockResolvedValue([]);
  });

  it('QS-01: renders Quick Setup form elements', () => {
    renderWithProviders(<QuickSetupShell />);

    expect(screen.getByText('Quick Setup')).toBeInTheDocument();
    expect(
      screen.getByText('Configure your resume in seconds'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/target job/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/resume name/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /start building/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('Work History')).toBeInTheDocument();
    expect(screen.getByText('Projects')).toBeInTheDocument();
    expect(screen.getByText('Skills')).toBeInTheDocument();
  });

  it('QS-06: auto-fills resume name from job.company when job is selected', async () => {
    const user = userEvent.setup();
    const { getByRole } = renderWithProviders(<QuickSetupShell />);

    // Click the select to open it
    const jobSelector = getByRole('combobox', { name: /target job/i });
    await user.click(jobSelector);

    // Wait for options to appear and click the first one
    const option = await screen.findByText('Frontend Engineer at Acme Corp');
    await user.click(option);

    const resumeNameInput = getByRole('textbox', { name: /resume name/i });
    expect(resumeNameInput).toHaveValue('Acme Corp');
  });

  it('QS-06: allows manual override of resume name after job selection', async () => {
    const user = userEvent.setup();
    const { getByRole } = renderWithProviders(<QuickSetupShell />);

    // Click the select to open it
    const jobSelector = getByRole('combobox', { name: /target job/i });
    await user.click(jobSelector);

    // Wait for options to appear and click the first one
    const option = await screen.findByText('Frontend Engineer at Acme Corp');
    await user.click(option);

    const resumeNameInput = getByRole('textbox', { name: /resume name/i });
    expect(resumeNameInput).toHaveValue('Acme Corp');

    await user.clear(resumeNameInput);
    await user.type(resumeNameInput, 'My Custom Resume');
    expect(resumeNameInput).toHaveValue('My Custom Resume');
  });

  it('INT-01: dispatches setDraft and setStep on Start Building click', async () => {
    const user = userEvent.setup();
    mockGetProfile.mockResolvedValue({
      id: 'user-1',
      email: 'john@example.com',
      fullName: 'John Doe',
      phone: '555-1234',
      city: 'San Francisco',
      state: 'CA',
      linkedInUrl: 'https://linkedin.com/in/johndoe',
      portfolioUrl: 'https://johndoe.dev',
    });

    renderWithProviders(<QuickSetupShell />);

    const startButton = screen.getByRole('button', { name: /start building/i });
    await user.click(startButton);

    await waitFor(() => {
      expect(mockSetDraft).toHaveBeenCalled();
      expect(mockSetStep).toHaveBeenCalledWith('review-export');
    });

    // Verify the draft structure
    const draftArg = mockSetDraft.mock.calls[0][0] as ResumeBuilderDraft;
    expect(draftArg.currentStep).toBe('review-export');
  });

  it('NAV-03: pre-fills contact info from profile on Start Building', async () => {
    const user = userEvent.setup();
    mockGetProfile.mockResolvedValue({
      id: 'user-1',
      email: 'john@example.com',
      fullName: 'John Doe',
      phone: '555-1234',
      city: 'San Francisco',
      state: 'CA',
      linkedInUrl: 'https://linkedin.com/in/johndoe',
      portfolioUrl: 'https://johndoe.dev',
    });

    renderWithProviders(<QuickSetupShell />);

    const startButton = screen.getByRole('button', { name: /start building/i });
    await user.click(startButton);

    await waitFor(() => {
      expect(mockSetDraft).toHaveBeenCalled();
    });

    const draftArg = mockSetDraft.mock.calls[0][0] as ResumeBuilderDraft;
    expect(draftArg.header.headerDisplayName).toBe('John Doe');
    expect(draftArg.header.headerEmail).toBe('john@example.com');
    expect(draftArg.header.headerPhone).toBe('555-1234');
    expect(draftArg.header.headerLinkedIn).toBe('https://linkedin.com/in/johndoe');
    expect(draftArg.header.headerLocation).toBe('San Francisco, CA');
  });

  it('graceful degradation: proceeds to review-export step even if profile fetch fails', async () => {
    const user = userEvent.setup();
    mockGetProfile.mockRejectedValue(new Error('Network error'));

    renderWithProviders(<QuickSetupShell />);

    const startButton = screen.getByRole('button', { name: /start building/i });
    await user.click(startButton);

    await waitFor(() => {
      expect(mockSetStep).toHaveBeenCalledWith('review-export');
    });

    expect(screen.getByText(/could not load profile/i)).toBeInTheDocument();
  });

  // ============================================
  // QS-03 Redux sync (section toggle OFF)
  // Note: Shell renders SkillsCard and ProjectsCard with interactive toggles
  // ============================================
  describe('QS-03: Section toggle Redux sync', () => {
    it('QS-03: toggling Skills section OFF dispatches setSelectedSkillIds([])', async () => {
      const user = userEvent.setup();
      renderWithProviders(<QuickSetupShell />);

      await user.click(screen.getByTestId('skills-toggle'));

      await waitFor(() => {
        expect(mockSetSelectedSkillIds).toHaveBeenCalledWith([]);
      });
    });

    it('QS-03: toggling Projects section OFF dispatches setSelectedProjectIds([])', async () => {
      const user = userEvent.setup();
      renderWithProviders(<QuickSetupShell />);

      await user.click(screen.getByTestId('projects-toggle'));

      await waitFor(() => {
        expect(mockSetSelectedProjectIds).toHaveBeenCalledWith([]);
      });
    });
  });

  // ============================================
  // ORG-02 empty section add affordance
  // ============================================
  describe('ORG-02: Empty section add affordance', () => {
    it('ORG-02: renders Skills card with toggle affordance', () => {
      renderWithProviders(<QuickSetupShell />);
      expect(screen.getByTestId('skills-card')).toBeInTheDocument();
      expect(screen.getByTestId('skills-toggle')).toBeInTheDocument();
    });

    it('ORG-02: renders Projects card with toggle affordance', () => {
      renderWithProviders(<QuickSetupShell />);
      expect(screen.getByTestId('projects-card')).toBeInTheDocument();
      expect(screen.getByTestId('projects-toggle')).toBeInTheDocument();
    });
  });

  // ============================================
  // QS-07: Start Fresh button
  // ============================================
  describe('QS-07: Start Fresh', () => {
    it('QS-07: renders Start Fresh button in header', () => {
      renderWithProviders(<QuickSetupShell />);
      const startFreshButton = screen.getByRole('button', { name: /start fresh/i });
      expect(startFreshButton).toBeInTheDocument();
      // Start Fresh is subtle (secondary style via color="inherit")
      expect(startFreshButton).toHaveTextContent('Start Fresh');
    });

    it('QS-07: clicking Start Fresh resets selectedJobId to null', async () => {
      const user = userEvent.setup();
      renderWithProviders(<QuickSetupShell />);

      // First select a job
      const jobSelector = screen.getByRole('combobox', { name: /target job/i });
      await user.click(jobSelector);
      const option = await screen.findByText('Frontend Engineer at Acme Corp');
      await user.click(option);

      // Now click Start Fresh
      const startFreshButton = screen.getByRole('button', { name: /start fresh/i });
      await user.click(startFreshButton);

      // Job selector should show empty selection (no job selected)
      expect(jobSelector).not.toHaveValue();
    });

    it('QS-07: clicking Start Fresh resets resumeName to empty string', async () => {
      const user = userEvent.setup();
      renderWithProviders(<QuickSetupShell />);

      // Type a resume name
      const resumeNameInput = screen.getByRole('textbox', { name: /resume name/i });
      await user.clear(resumeNameInput);
      await user.type(resumeNameInput, 'My Custom Resume');

      // Click Start Fresh
      const startFreshButton = screen.getByRole('button', { name: /start fresh/i });
      await user.click(startFreshButton);

      expect(resumeNameInput).toHaveValue('');
    });

    it('QS-07: clicking Start Fresh resets all section selections to empty arrays', async () => {
      const user = userEvent.setup();
      renderWithProviders(<QuickSetupShell />);

      // Click Start Fresh
      const startFreshButton = screen.getByRole('button', { name: /start fresh/i });
      await user.click(startFreshButton);

      await waitFor(() => {
        expect(mockSetSelectedSkillIds).toHaveBeenCalledWith([]);
        expect(mockSetSelectedProjectIds).toHaveBeenCalledWith([]);
        expect(mockSetWorkHistoryBulletIds).toHaveBeenCalledWith([]);
      });
    });

    it('QS-07: clicking Start Fresh does not open confirmation dialog', async () => {
      const user = userEvent.setup();
      renderWithProviders(<QuickSetupShell />);

      // Click Start Fresh
      const startFreshButton = screen.getByRole('button', { name: /start fresh/i });
      await user.click(startFreshButton);

      // Confirmation dialog should not be visible
      expect(screen.queryByText(/confirm your selections/i)).not.toBeInTheDocument();
    });
  });
});
