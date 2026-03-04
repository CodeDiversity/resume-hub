import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { AuthUser, LoginData, RegisterData, AuthResponse } from '@/services/auth';
import { loginSuccess, logout } from '@/features/auth/authSlice';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const authApi = createApi({
  reducerPath: 'authApi',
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
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, LoginData>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(loginSuccess({ user: data.user, token: data.access_token }));
        } catch {
          // Error handling done by queryFulfilled
        }
      },
    }),
    register: builder.mutation<AuthResponse, RegisterData>({
      query: (credentials) => ({
        url: '/auth/register',
        method: 'POST',
        body: credentials,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(loginSuccess({ user: data.user, token: data.access_token }));
        } catch {
          // Error handling done by queryFulfilled
        }
      },
    }),
    getCurrentUser: builder.query<AuthUser, void>({
      query: () => '/auth/me',
    }),
    logout: builder.mutation<void, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      async onQueryStarted(_, { dispatch }) {
        dispatch(logout());
      },
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useGetCurrentUserQuery, useLogoutMutation } = authApi;
