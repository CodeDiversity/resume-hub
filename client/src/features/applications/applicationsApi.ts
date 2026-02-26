import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Application, CreateApplicationDto, UpdateApplicationDto } from '../../services/applications';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const applicationsApi = createApi({
  reducerPath: 'applicationsApi',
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
