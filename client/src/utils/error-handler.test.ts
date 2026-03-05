import { describe, it, expect } from 'vitest';
import { getErrorMessage } from '@/utils/error-handler';

describe('getErrorMessage', () => {
  it('returns default message when error is null', () => {
    expect(getErrorMessage(null)).toBe('An unexpected error occurred. Please try again.');
  });

  it('handles HTTP 401 Unauthorized', () => {
    const error = { status: 401 };
    expect(getErrorMessage(error)).toBe('Session expired. Please log in again.');
  });

  it('handles HTTP 403 Forbidden', () => {
    const error = { status: 403 };
    expect(getErrorMessage(error)).toBe('You do not have permission to perform this action.');
  });

  it('handles HTTP 404 Not Found', () => {
    const error = { status: 404 };
    expect(getErrorMessage(error)).toBe('The requested resource was not found.');
  });

  it('handles HTTP 500 Internal Server Error', () => {
    const error = { status: 500 };
    expect(getErrorMessage(error)).toBe('A server error occurred. Please try again later.');
  });

  it('handles custom error codes', () => {
    const error = {
      status: 400,
      data: { code: 'RESUME_NOT_FOUND' }
    };
    expect(getErrorMessage(error)).toBe('The requested resume could not be found.');
  });

  it('falls back to data.message if available', () => {
    const error = {
      status: 400,
      data: { message: 'Custom validation error' }
    };
    expect(getErrorMessage(error)).toBe('Custom validation error');
  });

  it('handles array messages (from NestJS)', () => {
    const error = {
      status: 400,
      data: { message: ['First error', 'Second error'] }
    };
    expect(getErrorMessage(error)).toBe('First error');
  });
});
