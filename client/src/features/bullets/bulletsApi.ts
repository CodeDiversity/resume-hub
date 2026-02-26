import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Bullet, BulletTemplate, CreateBulletDto, UpdateBulletDto, CreateFromTemplateDto } from '../../services/bullets';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const bulletsApi = createApi({
  reducerPath: 'bulletsApi',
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
  tagTypes: ['Bullet', 'BulletTemplate'],
  endpoints: (builder) => ({
    getBullets: builder.query<Bullet[], string[] | void>({
      query: (tagFilters) => {
        const params = tagFilters?.length ? `?tags=${tagFilters.join(',')}` : '';
        return `/bullets${params}`;
      },
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Bullet' as const, id })), 'Bullet']
          : ['Bullet'],
    }),
    getBullet: builder.query<Bullet, string>({
      query: (id) => `/bullets/${id}`,
      providesTags: (_, __, id) => [{ type: 'Bullet' as const, id }],
    }),
    getTemplates: builder.query<BulletTemplate[], void>({
      query: () => '/bullets/templates',
      providesTags: ['BulletTemplate'],
    }),
    createBullet: builder.mutation<Bullet, CreateBulletDto>({
      query: (bullet) => ({
        url: '/bullets',
        method: 'POST',
        body: bullet,
      }),
      invalidatesTags: ['Bullet'],
    }),
    updateBullet: builder.mutation<Bullet, { id: string; data: UpdateBulletDto }>({
      query: ({ id, data }) => ({
        url: `/bullets/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Bullet' as const, id }, 'Bullet'],
    }),
    deleteBullet: builder.mutation<void, string>({
      query: (id) => ({
        url: `/bullets/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Bullet'],
    }),
    createFromTemplate: builder.mutation<Bullet, CreateFromTemplateDto>({
      query: (data) => ({
        url: '/bullets/from-template',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Bullet'],
    }),
  }),
});

export const {
  useGetBulletsQuery,
  useGetBulletQuery,
  useGetTemplatesQuery,
  useCreateBulletMutation,
  useUpdateBulletMutation,
  useDeleteBulletMutation,
  useCreateFromTemplateMutation,
} = bulletsApi;
