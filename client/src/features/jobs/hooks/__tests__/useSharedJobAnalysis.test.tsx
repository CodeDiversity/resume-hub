import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { useSharedJobAnalysis } from '@/features/jobs/hooks/useSharedJobAnalysis';
import { useGetJobAnalysisQuery } from '@/features/jobs/jobsApi';
import type { JobAnalysis } from '@shared/analysis.schema';

// Mock the jobsApi
vi.mock('@/features/jobs/jobsApi', () => ({
  useGetJobAnalysisQuery: vi.fn(),
}));

// Create a minimal mock store (using dummy reducer like existing tests)
const store = configureStore({
  reducer: {
    // Add minimal reducers if needed, but since we mock hooks it might not be necessary
    // except to satisfy the Provider.
    dummy: (state = {}) => state,
  },
});

const mockAnalysis: JobAnalysis = {
  score: 85,
  summary: 'Strong technical match with some missing soft skills.',
  matched: [
    {
      canonicalId: 'React',
      score: 1.0,
      isPriority: true,
      provenance: [
        { source: 'WorkHistory', detail: 'Senior Developer at ABC' },
      ],
      category: 'TECHNICAL',
    },
  ],
  missing: [
    {
      canonicalId: 'Communication',
      isPriority: false,
      category: 'SOFT',
    },
  ],
  suggestions: [],
  keywords: [
    { text: 'React', category: 'TECHNICAL', startIndex: 0, length: 5, canonicalId: 'react' },
    { text: 'TypeScript', category: 'TECHNICAL', startIndex: 0, length: 10, canonicalId: 'typescript' },
  ],
  breakdown: [
    {
      id: 'matched',
      title: 'Matched evidence',
      kind: 'matched',
      items: [],
    },
  ],
};

describe('useSharedJobAnalysis', () => {
  const mockUseGetJobAnalysisQuery = vi.mocked(useGetJobAnalysisQuery);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderHookWithProvider = (hook: () => ReturnType<typeof useSharedJobAnalysis>) => {
    return renderHook(hook, {
      wrapper: ({ children }) => (
        <Provider store={store}>{children}</Provider>
      ),
    });
  };

  it('should return loading state when query is loading', () => {
    mockUseGetJobAnalysisQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      isFetching: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useGetJobAnalysisQuery>);

    const { result } = renderHookWithProvider(() =>
      useSharedJobAnalysis({ jobId: 'job-123' }),
    );

    expect(result.current.state).toEqual({ status: 'loading' });
    expect(result.current.isLoading).toBe(true);
    expect(result.current.isRefreshing).toBe(false);
    expect(result.current.data).toBeNull();
  });

  it('should return refreshing state when query is fetching but not initial load', () => {
    mockUseGetJobAnalysisQuery.mockReturnValue({
      data: mockAnalysis,
      isLoading: false,
      isFetching: true,
      isError: false,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useGetJobAnalysisQuery>);

    const { result } = renderHookWithProvider(() =>
      useSharedJobAnalysis({ jobId: 'job-123' }),
    );

    expect(result.current.state).toEqual({ status: 'refreshing' });
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isRefreshing).toBe(true);
  });

  it('should return error state when query has error', () => {
    const mockError = new Error('Network error');
    mockUseGetJobAnalysisQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isFetching: false,
      isError: true,
      error: mockError,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useGetJobAnalysisQuery>);

    const { result } = renderHookWithProvider(() =>
      useSharedJobAnalysis({ jobId: 'job-123' }),
    );

    expect(result.current.state).toEqual({ status: 'error', error: mockError });
    expect(result.current.isError).toBe(true);
    expect(result.current.error).toBe(mockError);
  });

  it('should return empty state when data is null', () => {
    mockUseGetJobAnalysisQuery.mockReturnValue({
      data: null,
      isLoading: false,
      isFetching: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useGetJobAnalysisQuery>);

    const { result } = renderHookWithProvider(() =>
      useSharedJobAnalysis({ jobId: 'job-123' }),
    );

    expect(result.current.state).toEqual({ status: 'empty' });
    expect(result.current.data).toBeNull();
  });

  it('should return empty state when data is undefined', () => {
    mockUseGetJobAnalysisQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isFetching: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useGetJobAnalysisQuery>);

    const { result } = renderHookWithProvider(() =>
      useSharedJobAnalysis({ jobId: 'job-123' }),
    );

    expect(result.current.state).toEqual({ status: 'empty' });
    expect(result.current.data).toBeNull();
  });

  it('should return success state with data when query succeeds', () => {
    mockUseGetJobAnalysisQuery.mockReturnValue({
      data: mockAnalysis,
      isLoading: false,
      isFetching: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useGetJobAnalysisQuery>);

    const { result } = renderHookWithProvider(() =>
      useSharedJobAnalysis({ jobId: 'job-123' }),
    );

    expect(result.current.state).toEqual({ status: 'success', data: mockAnalysis });
    expect(result.current.data).toEqual(mockAnalysis);
  });

  it('should return empty state when jobId is not provided', () => {
    // When jobId is not provided, the query is skipped
    // RTK Query returns isLoading: false when skipped (query never executed)
    mockUseGetJobAnalysisQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isFetching: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useGetJobAnalysisQuery>);

    const { result } = renderHookWithProvider(() =>
      useSharedJobAnalysis({ jobId: undefined }),
    );

    // Should be empty state when query is skipped (no jobId)
    expect(result.current.state).toEqual({ status: 'empty' });
  });

  it('should skip query when skip option is true', () => {
    mockUseGetJobAnalysisQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      isFetching: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useGetJobAnalysisQuery>);

    const { result } = renderHookWithProvider(() =>
      useSharedJobAnalysis({ jobId: 'job-123', skip: true }),
    );

    expect(result.current.isLoading).toBe(true);
  });

  it('should expose refetch function', () => {
    const mockRefetch = vi.fn();
    mockUseGetJobAnalysisQuery.mockReturnValue({
      data: mockAnalysis,
      isLoading: false,
      isFetching: false,
      isError: false,
      error: null,
      refetch: mockRefetch,
    } as unknown as ReturnType<typeof useGetJobAnalysisQuery>);

    const { result } = renderHookWithProvider(() =>
      useSharedJobAnalysis({ jobId: 'job-123' }),
    );

    result.current.refetch();
    expect(mockRefetch).toHaveBeenCalled();
  });

  it('should correctly identify isFetching for refreshing state', () => {
    // Case: isFetching=true AND isLoading=false means refreshing
    mockUseGetJobAnalysisQuery.mockReturnValue({
      data: mockAnalysis,
      isLoading: false,
      isFetching: true,
      isError: false,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useGetJobAnalysisQuery>);

    const { result } = renderHookWithProvider(() =>
      useSharedJobAnalysis({ jobId: 'job-123' }),
    );

    expect(result.current.isRefreshing).toBe(true);
    expect(result.current.isFetching).toBe(true);
  });
});
