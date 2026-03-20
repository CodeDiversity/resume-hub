import { createApi } from '@reduxjs/toolkit/query/react';
import type { AuthUser, LoginData, RegisterData, AuthResponse } from '@/services/auth';
import { loginSuccess, logout } from '@/features/auth/authSlice';
import { baseQuery } from '@/services/rtk';
import type { ForgotPasswordDto, ResetPasswordDto } from '@shared/forms/auth.schema';

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery,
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
    forgotPassword: builder.mutation<{ message: string }, ForgotPasswordDto>({
      query: (data) => ({
        url: '/auth/forgot-password',
        method: 'POST',
        body: data,
      }),
    }),
    resetPassword: builder.mutation<{ message: string }, ResetPasswordDto>({
      query: (data) => ({
        url: '/auth/reset-password',
        method: 'POST',
        body: data,
      }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useGetCurrentUserQuery, useLogoutMutation, useForgotPasswordMutation, useResetPasswordMutation } = authApi;
