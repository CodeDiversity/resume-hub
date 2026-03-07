import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '@/services/rtk';
import type { Application, CreateApplicationDto, UpdateApplicationDto } from '@/services/applications';

export const applicationsApi = createApi({
  reducerPath: 'applicationsApi',
  baseQuery,
  tagTypes: ['Application'],
  endpoints: (builder) => ({
    getApplications: builder.query<Application[], string | void>({
      query: (stage) => (stage ? `/applications?stage=${stage}` : '/applications'),
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Application' as const, id })), 'Application']
          : ['Application'],
    }),
    getApplication: builder.query<Application, string>({
      query: (id) => `/applications/${id}`,
      providesTags: (_, __, id) => [{ type: 'Application' as const, id }],
    }),
    createApplication: builder.mutation<Application, CreateApplicationDto>({
      query: (application) => ({
        url: '/applications',
        method: 'POST',
        body: application,
      }),
      invalidatesTags: ['Application'],
    }),
    updateApplication: builder.mutation<Application, { id: string; data: UpdateApplicationDto }>({
      query: ({ id, data }) => ({
        url: `/applications/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Application' as const, id }, 'Application'],
    }),
    deleteApplication: builder.mutation<void, string>({
      query: (id) => ({
        url: `/applications/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Application'],
    }),
    updateStage: builder.mutation<Application, { id: string; stage: Application['stage'] }>({
      query: ({ id, stage }) => ({
        url: `/applications/${id}`,
        method: 'PATCH',
        body: { stage },
      }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Application' as const, id }, 'Application'],
    }),
  }),
});

export const {
  useGetApplicationsQuery,
  useGetApplicationQuery,
  useCreateApplicationMutation,
  useUpdateApplicationMutation,
  useDeleteApplicationMutation,
  useUpdateStageMutation,
} = applicationsApi;
