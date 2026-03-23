import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '@/services/rtk';
import type {
  CoverLetterTemplate,
  CreateCoverLetterTemplateDto,
  UpdateCoverLetterTemplateDto,
} from '@/features/coverLetters/types/coverLetter';

export const coverLetterTemplatesApi = createApi({
  reducerPath: 'coverLetterTemplatesApi',
  baseQuery,
  tagTypes: ['CoverLetterTemplate'],
  endpoints: (builder) => ({
    getCoverLetterTemplates: builder.query<CoverLetterTemplate[], void>({
      query: () => '/cover-letter-templates',
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'CoverLetterTemplate' as const, id })), 'CoverLetterTemplate']
          : ['CoverLetterTemplate'],
    }),
    getCoverLetterTemplate: builder.query<CoverLetterTemplate, string>({
      query: (id) => `/cover-letter-templates/${id}`,
      providesTags: (_, __, id) => [{ type: 'CoverLetterTemplate' as const, id }],
    }),
    createCoverLetterTemplate: builder.mutation<CoverLetterTemplate, CreateCoverLetterTemplateDto>({
      query: (dto) => ({
        url: '/cover-letter-templates',
        method: 'POST',
        body: dto,
      }),
      invalidatesTags: ['CoverLetterTemplate'],
    }),
    updateCoverLetterTemplate: builder.mutation<CoverLetterTemplate, { id: string; data: UpdateCoverLetterTemplateDto }>({
      query: ({ id, data }) => ({
        url: `/cover-letter-templates/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_, __, { id }) => [{ type: 'CoverLetterTemplate' as const, id }, 'CoverLetterTemplate'],
    }),
    deleteCoverLetterTemplate: builder.mutation<void, string>({
      query: (id) => ({
        url: `/cover-letter-templates/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['CoverLetterTemplate'],
    }),
    cloneCoverLetterTemplate: builder.mutation<CoverLetterTemplate, string>({
      query: (id) => ({
        url: `/cover-letter-templates/${id}/clone`,
        method: 'POST',
      }),
      invalidatesTags: ['CoverLetterTemplate'],
    }),
  }),
});

export const {
  useGetCoverLetterTemplatesQuery,
  useGetCoverLetterTemplateQuery,
  useCreateCoverLetterTemplateMutation,
  useUpdateCoverLetterTemplateMutation,
  useDeleteCoverLetterTemplateMutation,
  useCloneCoverLetterTemplateMutation,
} = coverLetterTemplatesApi;
