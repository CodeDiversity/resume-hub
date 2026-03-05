import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Job, CreateJobDto, UpdateJobDto } from '@/services/jobs';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface Provenance {
  source: string;
  detail: string;
}

export interface MatchedKeyword {
  canonicalId: string;
  score: number;
  isPriority: boolean;
  provenance: Provenance[];
  category: string;
}

export interface MissingKeyword {
  canonicalId: string;
  isPriority: boolean;
  category: string;
}

export const ActionType = {
  ADD_TO_RESUME: 'ADD_TO_RESUME',
  CREATE_CONTENT: 'CREATE_CONTENT',
  UPDATE_SKILLS: 'UPDATE_SKILLS',
} as const;
export type ActionType = (typeof ActionType)[keyof typeof ActionType];

export const SuggestionCategory = {
  EXISTING_BULLET: 'EXISTING_BULLET',
  EXISTING_SKILL: 'EXISTING_SKILL',
  CONTENT_GAP: 'CONTENT_GAP',
} as const;
export type SuggestionCategory = (typeof SuggestionCategory)[keyof typeof SuggestionCategory];

export interface SuggestionMetadata {
  bulletId?: string;
  skillId?: string;
  contentHint?: string;
  keyword?: string;
  category?: string;
}

export interface Suggestion {
  id: string;
  keyword: string;
  category: SuggestionCategory;
  action: ActionType;
  title: string;
  description: string;
  metadata: SuggestionMetadata;
}

export interface JobAnalysis {
  score: number;
  summary: string;
  matched: MatchedKeyword[];
  missing: MissingKeyword[];
  suggestions: Suggestion[];
}

export const jobsApi = createApi({
  reducerPath: 'jobsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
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
