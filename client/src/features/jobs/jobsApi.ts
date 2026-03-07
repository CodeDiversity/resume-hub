import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '@/services/rtk';
import type { Job, CreateJobDto, UpdateJobDto } from '@/services/jobs';
import type {
  ActionType as SharedActionType,
  JobAnalysis,
  SuggestionCategory as SharedSuggestionCategory,
} from '@shared/analysis.schema';
export type {
  BreakdownGroup,
  BreakdownItem,
  GapType,
  MatchType,
  MatchedKeyword,
  MissingKeyword,
  Provenance,
  ScoreFactor,
  Suggestion,
} from '@shared/analysis.schema';

export const ActionType = {
  ADD_TO_RESUME: 'ADD_TO_RESUME',
  CREATE_CONTENT: 'CREATE_CONTENT',
  UPDATE_SKILLS: 'UPDATE_SKILLS',
} as const;
export type ActionType = SharedActionType;

export const SuggestionCategory = {
  EXISTING_BULLET: 'EXISTING_BULLET',
  EXISTING_SKILL: 'EXISTING_SKILL',
  CONTENT_GAP: 'CONTENT_GAP',
} as const;
export type SuggestionCategory = SharedSuggestionCategory;

export const jobsApi = createApi({
  reducerPath: 'jobsApi',
  baseQuery,
  tagTypes: ['Job'],
  endpoints: (builder) => ({
    getJobs: builder.query<Job[], void>({
      query: () => '/jobs',
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Job' as const, id })), 'Job']
          : ['Job'],
    }),
    getJob: builder.query<Job, string>({
      query: (id) => `/jobs/${id}`,
      providesTags: (_, __, id) => [{ type: 'Job' as const, id }],
    }),
    getJobAnalysis: builder.query<JobAnalysis, string>({
      query: (id) => `/jobs/${id}/analysis`,
      providesTags: (_, __, id) => [{ type: 'Job' as const, id: `analysis-${id}` }],
    }),
    createJob: builder.mutation<Job, CreateJobDto>({
      query: (job) => ({
        url: '/jobs',
        method: 'POST',
        body: job,
      }),
      invalidatesTags: ['Job'],
    }),
    updateJob: builder.mutation<Job, { id: string; data: UpdateJobDto }>({
      query: ({ id, data }) => ({
        url: `/jobs/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Job' as const, id }, 'Job'],
    }),
    deleteJob: builder.mutation<void, string>({
      query: (id) => ({
        url: `/jobs/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Job'],
    }),
  }),
});

export const {
  useGetJobsQuery,
  useGetJobQuery,
  useGetJobAnalysisQuery,
  useCreateJobMutation,
  useUpdateJobMutation,
  useDeleteJobMutation,
} = jobsApi;
