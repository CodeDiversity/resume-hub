import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '@/services/rtk';
import type { Skill, CreateSkillDto, UpdateSkillDto } from '@/services/skills';

export const skillsApi = createApi({
  reducerPath: 'skillsApi',
  baseQuery,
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
