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
vi.mock('@/features/resumes/components/build-resume/SectionCards/SkillsCard', () => {
  const { useState } = require('react');
  return {
    default: ({ onToggle }: { onToggle: (enabled: boolean) => void }) => {
      const [enabled, setEnabled] = useState(true);
      return (
        <div data-testid="skills-card">
          <button
            data-testid="skills-toggle"
            onClick={() => {
              const newState = !enabled;
              setEnabled(newState);
              onToggle(newState);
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
    default: ({ onToggle }: { onToggle: (enabled: boolean) => void }) => {
      const [enabled, setEnabled] = useState(true);
      return (
        <div data-testid="projects-card">
          <button
            data-testid="projects-toggle"
            onClick={() => {
              const newState = !enabled;
              setEnabled(newState);
              onToggle(newState);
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
    default: ({ onToggle }: { onToggle: (enabled: boolean) => void }) => {
      const [enabled, setEnabled] = useState(true);
      return (
        <div data-testid="workhistory-card">
          <button
            data-testid="workhistory-toggle"
            onClick={() => {
              const newState = !enabled;
              setEnabled(newState);
              onToggle(newState);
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
      onToggle,
      onModeChange,
    }: {
      onToggle: (enabled: boolean) => void;
      onModeChange: (mode: 'auto-pilot' | 'manual') => void;
    }) => {
      const [enabled, setEnabled] = useState(false);
      return (
        <div data-testid="coverletter-card">
          <button
            data-testid="coverletter-toggle"
            onClick={() => {
              const newState = !enabled;
              setEnabled(newState);
              onToggle(newState);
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
});
