import { createApi } from '@reduxjs/toolkit/query/react';
import type { Resume, CreateResumeDto, UpdateResumeDto } from '@/services/resumes';
import { baseQuery } from '@/services/rtk';
import { applicationsApi } from '@/features/applications/applicationsApi';

export const resumesApi = createApi({
  reducerPath: 'resumesApi',
  baseQuery,
  tagTypes: ['Resume'],
  endpoints: (builder) => ({
    getResumes: builder.query<Resume[], void>({
      query: () => '/resumes',
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Resume' as const, id })), 'Resume']
          : ['Resume'],
    }),
    getResume: builder.query<Resume, string>({
      query: (id) => `/resumes/${id}`,
      providesTags: (_, __, id) => [{ type: 'Resume' as const, id }],
    }),
    createResume: builder.mutation<Resume, CreateResumeDto>({
      query: (resume) => ({
        url: '/resumes',
        method: 'POST',
        body: resume,
      }),
      invalidatesTags: ['Resume'],
    }),
    updateResume: builder.mutation<Resume, { id: string; data: UpdateResumeDto }>({
      query: ({ id, data }) => ({
        url: `/resumes/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Resume' as const, id }, 'Resume'],
    }),
    togglePublicVisibility: builder.mutation<Resume, { id: string; isPublic: boolean }>({
      query: ({ id, isPublic }) => ({
        url: `/resumes/${id}/public`,
        method: 'PATCH',
        body: { isPublic },
      }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Resume' as const, id }, 'Resume'],
    }),
    deleteResume: builder.mutation<void, string>({
      query: (id) => ({
        url: `/resumes/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Resume'],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        await queryFulfilled;
        dispatch(applicationsApi.util.invalidateTags(['Application']));
      },
    }),
  }),
});

export const {
  useGetResumesQuery,
  useGetResumeQuery,
  useCreateResumeMutation,
  useUpdateResumeMutation,
  useTogglePublicVisibilityMutation,
  useDeleteResumeMutation,
} = resumesApi;
