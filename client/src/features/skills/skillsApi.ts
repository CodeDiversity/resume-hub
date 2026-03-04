import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Skill, CreateSkillDto, UpdateSkillDto } from '../../services/skills';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const skillsApi = createApi({
  reducerPath: 'skillsApi',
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
  tagTypes: ['Skill'],
  endpoints: (builder) => ({
    getSkills: builder.query<Skill[], void>({
      query: () => '/skills',
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Skill' as const, id })), 'Skill']
          : ['Skill'],
    }),
    getSkill: builder.query<Skill, string>({
      query: (id) => `/skills/${id}`,
      providesTags: (_, __, id) => [{ type: 'Skill' as const, id }],
    }),
    createSkill: builder.mutation<Skill, CreateSkillDto>({
      query: (skill) => ({
        url: '/skills',
        method: 'POST',
        body: skill,
      }),
      invalidatesTags: ['Skill'],
    }),
    updateSkill: builder.mutation<Skill, { id: string; data: UpdateSkillDto }>({
      query: ({ id, data }) => ({
        url: `/skills/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Skill' as const, id }, 'Skill'],
    }),
    deleteSkill: builder.mutation<void, string>({
      query: (id) => ({
        url: `/skills/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Skill'],
    }),
  }),
});

export const {
  useGetSkillsQuery,
  useGetSkillQuery,
  useCreateSkillMutation,
  useUpdateSkillMutation,
  useDeleteSkillMutation,
} = skillsApi;
