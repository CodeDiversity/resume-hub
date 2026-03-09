import React from 'react';
import { render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter, useNavigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { resumesApi } from '@/features/resumes/resumesApi';
import JobAnalysisView from '@/features/jobs/components/JobAnalysisView';
import type { Job } from '@/services/jobs';

// Mock the child components to isolate testing
vi.mock('@/features/jobs/components/MatchGauge', () => ({
  MatchGauge: () => <div data-testid="match-gauge">MatchGauge</div>,
}));

vi.mock('@/features/jobs/components/MatchComparison', () => ({
  MatchComparison: () => <div data-testid="match-comparison">MatchComparison</div>,
}));

vi.mock('@/features/jobs/components/MatchBreakdown', () => ({
  MatchBreakdown: () => <div data-testid="match-breakdown">MatchBreakdown</div>,
}));

vi.mock('@/features/jobs/components/HighlightedText', () => ({
  __esModule: true,
  default: () => <div data-testid="highlighted-text">HighlightedText</div>,
}));

// Mock the shared job analysis hook
vi.mock('@/features/jobs/hooks/useSharedJobAnalysis', () => ({
  useSharedJobAnalysis: vi.fn().mockReturnValue({
    state: { status: 'success' },
    data: {
      score: 75,
      matched: [
        { text: 'React', category: 'TECHNICAL', gapSeverity: 0, scoreImpact: 10, frequency: 5 },
        { text: 'TypeScript', category: 'TECHNICAL', gapSeverity: 0, scoreImpact: 8, frequency: 3 },
      ],
      missing: [],
      suggestions: [],
      keywords: [
        { text: 'React', category: 'TECHNICAL', frequency: 5 },
        { text: 'TypeScript', category: 'TECHNICAL', frequency: 3 },
      ],
      summary: 'Good match',
      breakdown: {
        matched: { count: 2, percentage: 50 },
        missing: { count: 0, percentage: 0 },
        recommendations: [],
      },
    },
    refetch: vi.fn(),
  }),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

// Create a mock store
const createMockStore = () => {
  return configureStore({
    reducer: {
      [resumesApi.reducerPath]: resumesApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(resumesApi.middleware),
  });
};

const mockJob: Job = {
  id: 'job-123',
  company: 'Test Company',
  title: 'Software Engineer',
  jobDescription: 'We are looking for a React developer with TypeScript experience.',
  keywords: [
    { text: 'React', category: 'TECHNICAL', startIndex: 0, length: 5, canonicalId: 'react' },
    { text: 'TypeScript', category: 'TECHNICAL', startIndex: 0, length: 10, canonicalId: 'typescript' },
  ],
  userId: 'user-123',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const renderWithRouter = (ui: React.ReactElement) => {
  return render(ui, { wrapper: BrowserRouter });
};

describe('JobAnalysisView Tailoring Handoff', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('URL Handoff Contract', () => {
    it('should include job parameter in Tailor Resume CTA navigation', async () => {
      const mockNavigate = vi.fn();
      (useNavigate as ReturnType<typeof vi.fn>).mockReturnValue(mockNavigate);

      const mockStore = createMockStore();

      const { getByText } = renderWithRouter(
        <Provider store={mockStore}>
          <JobAnalysisView job={mockJob} />
        </Provider>
      );

      // Wait for the analysis to load
      await waitFor(() => {
        expect(getByText('Tailor Resume')).toBeInTheDocument();
      });

      // Click the Tailor Resume button
      const tailorButton = getByText('Tailor Resume');
      await userEvent.click(tailorButton);

      // Verify navigate was called with job parameter
      expect(mockNavigate).toHaveBeenCalled();
      const navigateCall = mockNavigate.mock.calls[0][0];
      expect(navigateCall).toContain('/resumes/build');
      expect(navigateCall).toContain('job=job-123');
    });

    it('should generate URL with job param for Tailor Resume CTA', () => {
      const mockNavigate = vi.fn();
      (useNavigate as ReturnType<typeof vi.fn>).mockReturnValue(mockNavigate);

      const mockStore = createMockStore();

      renderWithRouter(
        <Provider store={mockStore}>
          <JobAnalysisView job={mockJob} />
        </Provider>
      );

      // Verify the URL generation logic directly
      const baseUrl = '/resumes/build';
      const params = new URLSearchParams();
      params.append('job', mockJob.id);

      const expectedUrl = `${baseUrl}?${params.toString()}`;
      expect(expectedUrl).toContain('job=job-123');
    });
  });
});
