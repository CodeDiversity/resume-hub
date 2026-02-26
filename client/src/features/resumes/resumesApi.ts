import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Resume, CreateResumeDto, UpdateResumeDto } from '../../services/resumes';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const resumesApi = createApi({
  reducerPath: 'resumesApi',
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
    deleteResume: builder.mutation<void, string>({
      query: (id) => ({
        url: `/resumes/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Resume'],
    }),
  }),
});

export const {
  useGetResumesQuery,
  useGetResumeQuery,
  useCreateResumeMutation,
  useUpdateResumeMutation,
  useDeleteResumeMutation,
} = resumesApi;
