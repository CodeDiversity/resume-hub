import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '@/services/rtk';
import type { Interview, CreateInterviewDto, UpdateInterviewDto, InterviewOutcome } from '@/features/interviews/types';

// Re-export types for convenience
export type { Interview, CreateInterviewDto, UpdateInterviewDto, InterviewOutcome };

export const interviewsApi = createApi({
  reducerPath: 'interviewsApi',
  baseQuery,
  tagTypes: ['Interview'],
  endpoints: (builder) => ({
    // Get all interviews for stats dashboard
    getInterviews: builder.query<Interview[], void>({
      query: () => '/interviews',
      providesTags: ['Interview'],
      // Transform: map null outcome to 'PENDING'
      transformResponse: (response: Interview[]) => {
        return response.map((interview) => ({
          ...interview,
          outcome: interview.outcome ?? 'PENDING',
        }));
      },
    }),

    // Get all interviews for a specific application
    getInterviewsByApplication: builder.query<Interview[], string>({
      query: (applicationId) => `/applications/${applicationId}/interviews`,
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Interview' as const, id })), 'Interview']
          : ['Interview'],
      // Transform: map null outcome to 'PENDING'
      transformResponse: (response: Interview[]) => {
        return response.map((interview) => ({
          ...interview,
          outcome: interview.outcome ?? 'PENDING',
        }));
      },
    }),

    // Create a new interview
    createInterview: builder.mutation<Interview, { applicationId: string; data: CreateInterviewDto }>({
      query: ({ applicationId, data }) => ({
        url: `/applications/${applicationId}/interviews`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Interview'],
    }),

    // Update an existing interview
    updateInterview: builder.mutation<Interview, { id: string; applicationId: string; data: UpdateInterviewDto }>({
      query: ({ id, applicationId, data }) => {
        // Transform: map 'PENDING' outcome to undefined for server
        const transformedData = {
          ...data,
          outcome: data.outcome !== undefined ? (data.outcome === 'PENDING' ? undefined : data.outcome) : undefined,
        };
        return {
          url: `/applications/${applicationId}/interviews/${id}`,
          method: 'PATCH',
          body: transformedData,
        };
      },
      invalidatesTags: (_, __, { id }) => [{ type: 'Interview' as const, id }, 'Interview'],
      // Transform response: map null outcome to 'PENDING'
      transformResponse: (response: Interview) => ({
        ...response,
        outcome: response.outcome ?? 'PENDING',
      }),
    }),

    // Delete an interview
    deleteInterview: builder.mutation<void, { id: string; applicationId: string }>({
      query: ({ id, applicationId }) => ({
        url: `/applications/${applicationId}/interviews/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Interview'],
    }),
  }),
});

export const {
  useGetInterviewsQuery,
  useGetInterviewsByApplicationQuery,
  useCreateInterviewMutation,
  useUpdateInterviewMutation,
  useDeleteInterviewMutation,
} = interviewsApi;
