import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import QuickSetupShell from '../QuickSetupShell';
import builderReducer from '@/features/resumes/redux/builderSlice';
import { jobsApi } from '@/features/jobs/jobsApi';

// Mock getProfile
vi.mock('@/services/profile', () => ({
  getProfile: vi.fn(),
}));

// Mock useGetJobsQuery
const mockJobs = [
  { id: 'job-1', title: 'Frontend Engineer', company: 'Acme Corp' },
  { id: 'job-2', title: 'Backend Engineer', company: 'Beta Inc' },
];

const createTestStore = () =>
  configureStore({
    reducer: {
      builder: builderReducer,
      [jobsApi.reducerPath]: jobsApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(jobsApi.middleware),
  });

const renderWithProviders = (ui: React.ReactElement) => {
  const store = createTestStore();
  return render(
    <Provider store={store}>
      <MemoryRouter>{ui}</MemoryRouter>
    </Provider>,
  );
};

// Access the mocked getProfile
import { getProfile } from '@/services/profile';

describe('QuickSetupShell', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Default mock implementation returns empty jobs
    vi.mocked(jobsApi.endpoints.getJobs.select()).mockReturnValue({
      data: mockJobs,
      isLoading: false,
    } as any);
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
    const { getByLabelText } = renderWithProviders(<QuickSetupShell />);

    const jobSelector = getByLabelText(/target job/i);
    fireEvent.change(jobSelector, { target: { value: 'job-1' } });

    const resumeNameInput = getByLabelText(/resume name/i);
    expect(resumeNameInput).toHaveValue('Acme Corp');
  });

  it('QS-06: allows manual override of resume name after job selection', async () => {
    const { getByLabelText } = renderWithProviders(<QuickSetupShell />);

    const jobSelector = getByLabelText(/target job/i);
    fireEvent.change(jobSelector, { target: { value: 'job-1' } });

    const resumeNameInput = getByLabelText(/resume name/i);
    expect(resumeNameInput).toHaveValue('Acme Corp');

    fireEvent.change(resumeNameInput, { target: { value: 'My Custom Resume' } });
    expect(resumeNameInput).toHaveValue('My Custom Resume');
  });

  it('INT-01: dispatches setDraft and setStep on Start Building click', async () => {
    const mockProfile = {
      id: 'user-1',
      email: 'john@example.com',
      fullName: 'John Doe',
      phone: '555-1234',
      city: 'San Francisco',
      state: 'CA',
      linkedInUrl: 'https://linkedin.com/in/johndoe',
      portfolioUrl: 'https://johndoe.dev',
    };

    vi.mocked(getProfile).mockResolvedValue(mockProfile);

    const store = createTestStore();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <QuickSetupShell />
        </MemoryRouter>
      </Provider>,
    );

    const startButton = screen.getByRole('button', { name: /start building/i });
    fireEvent.click(startButton);

    await waitFor(() => {
      const state = store.getState().builder;
      expect(state.currentStep).toBe('review-export');
      expect(state.metadata.name).toBe('');
    });
  });

  it('NAV-03: pre-fills contact info from profile on Start Building', async () => {
    const mockProfile = {
      id: 'user-1',
      email: 'john@example.com',
      fullName: 'John Doe',
      phone: '555-1234',
      city: 'San Francisco',
      state: 'CA',
      linkedInUrl: 'https://linkedin.com/in/johndoe',
      portfolioUrl: 'https://johndoe.dev',
    };

    vi.mocked(getProfile).mockResolvedValue(mockProfile);

    const store = createTestStore();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <QuickSetupShell />
        </MemoryRouter>
      </Provider>,
    );

    const startButton = screen.getByRole('button', { name: /start building/i });
    fireEvent.click(startButton);

    await waitFor(() => {
      const state = store.getState().builder;
      expect(state.header.headerDisplayName).toBe('John Doe');
      expect(state.header.headerEmail).toBe('john@example.com');
      expect(state.header.headerPhone).toBe('555-1234');
      expect(state.header.headerLinkedIn).toBe('https://linkedin.com/in/johndoe');
      expect(state.header.headerLocation).toBe('San Francisco, CA');
    });
  });

  it('graceful degradation: proceeds to review-export step even if profile fetch fails', async () => {
    vi.mocked(getProfile).mockRejectedValue(new Error('Network error'));

    const store = createTestStore();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <QuickSetupShell />
        </MemoryRouter>
      </Provider>,
    );

    const startButton = screen.getByRole('button', { name: /start building/i });
    fireEvent.click(startButton);

    await waitFor(() => {
      const state = store.getState().builder;
      expect(state.currentStep).toBe('review-export');
    });

    expect(screen.getByText(/could not load profile/i)).toBeInTheDocument();
  });
});
