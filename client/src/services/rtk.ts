import { fetchBaseQuery, type BaseQueryFn, type FetchArgs, type FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { showSnackbar } from '@/features/ui/uiSlice';
import { getErrorMessage } from '@/utils/error-handler';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE,
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

export const baseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  if (result.error) {
    const message = getErrorMessage(result.error);
    api.dispatch(showSnackbar({ message, severity: 'error' }));
  }

  return result;
};
