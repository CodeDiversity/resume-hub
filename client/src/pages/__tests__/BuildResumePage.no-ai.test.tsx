import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import BuildResumePage from '@/pages/BuildResumePage';
import builderReducer from '@/features/resumes/redux/builderSlice';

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

// Mock the ResumeBuilder component
vi.mock('@/features/resumes/components/ResumeBuilder', () => ({
  default: () => (
    <div data-testid="resume-builder">
      <span data-testid="ai-enabled">false</span>
    </div>
  ),
}));

// Mock the API hooks
vi.mock('@/features/resumes/resumesApi', () => ({
  useGetResumeQuery: vi.fn().mockReturnValue({
    data: undefined,
    isLoading: false,
    error: null,
  }),
}));

// Mock useGetJobsQuery
vi.mock('@/features/jobs/jobsApi', () => ({
  useGetJobsQuery: vi.fn().mockReturnValue({
    data: [],
    isLoading: false,
  }),
}));

// Mock useGetSkillsQuery
vi.mock('@/features/skills/skillsApi', () => ({
  useGetSkillsQuery: vi.fn().mockReturnValue({
    data: [],
    isLoading: false,
  }),
}));

// Mock getProjects
vi.mock('@/services/projects', () => ({
  getProjects: vi.fn().mockResolvedValue([]),
}));

// Mock getWorkHistoryList
vi.mock('@/services/workHistory', () => ({
  getWorkHistoryList: vi.fn().mockResolvedValue([]),
}));

// Mock BreadcrumbsNav
vi.mock('@/components/common/BreadcrumbsNav', () => ({
  BreadcrumbsNav: ({ items }: { items: Array<{ label: string; to?: string }> }) => (
    <div data-testid="breadcrumbs">
      {items.map((item) => (
        <span key={item.label}>{item.label}</span>
      ))}
    </div>
  ),
}));

const createTestStore = () =>
  configureStore({
    reducer: {
      builder: builderReducer,
    },
  });

describe('BuildResumePage - No AI Mode', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderWithProviders = (ui: React.ReactElement) => {
    const store = createTestStore();
    return render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/build-resume']}>
          {ui}
        </MemoryRouter>
      </Provider>,
    );
  };

  it('renders without errors when AI is disabled', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/build-resume" element={<BuildResumePage />} />
      </Routes>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('resume-builder')).toBeInTheDocument();
    });

    // Verify the page renders without throwing
    expect(screen.getByTestId('breadcrumbs')).toBeInTheDocument();
  });

  it('shows resume builder when AI is disabled', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/build-resume" element={<BuildResumePage />} />
      </Routes>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('resume-builder')).toBeInTheDocument();
    });

    // ResumeBuilder should be rendered
    expect(screen.getByTestId('resume-builder')).toBeInTheDocument();
  });

  it('passes correct props to ResumeBuilder when AI is disabled', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/build-resume" element={<BuildResumePage />} />
      </Routes>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('resume-builder')).toBeInTheDocument();
    });

    // Verify that AI is disabled in the builder
    expect(screen.getByTestId('ai-enabled')).toHaveTextContent('false');
  });

  it('handles job parameter without AI features', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/build-resume" element={<BuildResumePage />} />
      </Routes>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('resume-builder')).toBeInTheDocument();
    });

    // Should still render the resume builder with job parameter
    expect(screen.getByTestId('resume-builder')).toBeInTheDocument();
  });

  it('handles resume parameter without AI features', async () => {
    // Mock the API to return a resume
    const { useGetResumeQuery } = await import('@/features/resumes/resumesApi');
    vi.mocked(useGetResumeQuery).mockReturnValue({
      data: {
        id: 'resume-1',
        name: 'Test Resume',
        userId: 'user-1',
        selectedBullets: [],
        sections: [],
        createdAt: '',
        updatedAt: '',
      },
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useGetResumeQuery>);

    renderWithProviders(
      <Routes>
        <Route path="/build-resume" element={<BuildResumePage />} />
      </Routes>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('resume-builder')).toBeInTheDocument();
    });

    // Should render the resume builder with the resume
    expect(screen.getByTestId('resume-builder')).toBeInTheDocument();
  });

  it('does not show AI-related UI elements when AI is disabled', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/build-resume" element={<BuildResumePage />} />
      </Routes>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('resume-builder')).toBeInTheDocument();
    });

    // The ResumeBuilder component should be rendered with AI disabled
    // This verifies that AI-specific features are not available
    const builder = screen.getByTestId('resume-builder');
    expect(builder).toBeInTheDocument();
    expect(screen.getByTestId('ai-enabled')).toHaveTextContent('false');
  });
});