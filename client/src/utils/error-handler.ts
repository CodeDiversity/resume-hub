export interface ApiError {
  status: number;
  data?: {
    message?: string;
    code?: string;
  };
}

const ERROR_MESSAGE_MAP: Record<string, string> = {
  RESUME_NOT_FOUND: 'The requested resume could not be found.',
  USER_NOT_FOUND: 'The requested user could not be found.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  INTERNAL_SERVER_ERROR: 'A server error occurred. Please try again later.',
  DEFAULT: 'An unexpected error occurred. Please try again.',
};

const HTTP_STATUS_MAP: Record<number, string> = {
  401: 'Session expired. Please log in again.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested resource was not found.',
  500: 'A server error occurred. Please try again later.',
};

export function getErrorMessage(error: unknown): string {
  if (!error) return ERROR_MESSAGE_MAP.DEFAULT;

  const apiError = error as Partial<ApiError>;
  const status = apiError.status;
  const data = apiError.data;

  // 1. Check for specific custom error codes
  if (data?.code && ERROR_MESSAGE_MAP[data.code]) {
    return ERROR_MESSAGE_MAP[data.code];
  }

  // 2. Check for common HTTP status codes
  if (status && HTTP_STATUS_MAP[status]) {
    return HTTP_STATUS_MAP[status];
  }

  // 3. Fallback to data.message if available
  if (data?.message) {
    return Array.isArray(data.message) ? data.message[0] : data.message;
  }

  return ERROR_MESSAGE_MAP.DEFAULT;
}
