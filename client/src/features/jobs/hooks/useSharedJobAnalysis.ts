import { skipToken } from '@reduxjs/toolkit/query/react';
import { useGetJobAnalysisQuery } from '@/features/jobs/jobsApi';
import type { JobAnalysis } from '@shared/analysis.schema';

export type AnalysisState =
  | { status: 'loading' }
  | { status: 'refreshing' }
  | { status: 'empty' }
  | { status: 'error'; error: unknown }
  | { status: 'success'; data: JobAnalysis };

export interface UseSharedJobAnalysisOptions {
  /** The job ID to fetch analysis for */
  jobId?: string;
  /** Skip the query if jobId is not provided */
  skip?: boolean;
}

export interface UseSharedJobAnalysisResult {
  /** The analysis data if available */
  data: JobAnalysis | null;
  /** The current normalized state */
  state: AnalysisState;
  /** Whether the query is currently loading (initial load) */
  isLoading: boolean;
  /** Whether the query is currently refreshing (subsequent load) */
  isRefreshing: boolean;
  /** Whether there was an error */
  isError: boolean;
  /** The raw error object if present */
  error: unknown;
  /** Function to retry/refetch the analysis */
  refetch: () => void;
  /** Whether the query is currently fetching */
  isFetching: boolean;
}

/**
 * Canonical hook for fetching saved-job analysis.
 *
 * This hook is the ONLY owner of saved-job analysis query semantics.
 * It normalizes RTK Query state into explicit buckets: loading, refreshing, empty, error, success.
 *
 * Key behaviors:
 * - Uses skipToken when jobId is missing to avoid "empty string args" patterns
 * - Distinguishes between initial loading (isLoading) and background refresh (isFetching)
 * - Treats null responses as empty state, not errors
 * - Exposes refetch for manual retry/refresh
 */
export function useSharedJobAnalysis(
  options: UseSharedJobAnalysisOptions,
): UseSharedJobAnalysisResult {
  const { jobId, skip = false } = options;

  // Use skipToken pattern to avoid empty string args - this is the canonical way
  // to skip RTK Query requests when IDs are missing
  const queryArg = jobId && !skip ? jobId : skipToken;

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetJobAnalysisQuery(queryArg, {
    // Only skip if explicitly told to or no jobId
    skip: skip || !jobId,
  });

  // Normalize state into explicit buckets
  const state: AnalysisState = (() => {
    if (isLoading) {
      return { status: 'loading' };
    }
    if (isFetching) {
      return { status: 'refreshing' };
    }
    if (isError) {
      return { status: 'error', error };
    }
    if (data === null || data === undefined) {
      return { status: 'empty' };
    }
    return { status: 'success', data };
  })();

  return {
    data: data ?? null,
    state,
    isLoading,
    isRefreshing: isFetching && !isLoading,
    isError,
    error,
    refetch,
    isFetching,
  };
}

export default useSharedJobAnalysis;
