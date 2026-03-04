import { describe, it, expect, vi, beforeEach } from 'vitest';
import reducer, {
  setUser,
  setToken,
  setLoading,
  setError,
  loginSuccess,
  loginFailure,
  logout,
} from '@/features/auth/authSlice';
import type { AuthUser } from '@/services/auth';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: vi.fn((key: string) => { delete store[key]; }),
    clear: vi.fn(() => { store = {}; }),
  };
})();

Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock });

describe('authSlice', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe('reducers', () => {
    it('should return the initial state with no stored auth', () => {
      // The actual initial state depends on localStorage
      // When no token/user in localStorage, user is null and token is undefined
      const state = reducer(undefined, { type: 'unknown' });
      expect(state.user).toBeNull();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });

    it('should handle setUser', () => {
      const user: AuthUser = { id: '1', email: 'test@example.com' };
      const state = reducer(undefined, setUser(user));
      expect(state.user).toEqual(user);
      expect(localStorage.setItem).toHaveBeenCalledWith('auth_user', JSON.stringify(user));
    });

    it('should handle setUser with null', () => {
      const state = reducer(undefined, setUser(null));
      expect(state.user).toBeNull();
      expect(localStorage.removeItem).toHaveBeenCalledWith('auth_user');
    });

    it('should handle setToken', () => {
      const state = reducer(undefined, setToken('test-token'));
      expect(state.token).toBe('test-token');
      expect(localStorage.setItem).toHaveBeenCalledWith('auth_token', 'test-token');
    });

    it('should handle setToken with null', () => {
      const state = reducer(undefined, setToken(null));
      expect(state.token).toBeNull();
      expect(localStorage.removeItem).toHaveBeenCalledWith('auth_token');
    });

    it('should handle setLoading', () => {
      const state = reducer(undefined, setLoading(true));
      expect(state.isLoading).toBe(true);
    });

    it('should handle setError', () => {
      const state = reducer(undefined, setError('Error message'));
      expect(state.error).toBe('Error message');
    });

    it('should handle loginSuccess', () => {
      const user: AuthUser = { id: '1', email: 'test@example.com' };
      const state = reducer(undefined, loginSuccess({ user, token: 'token-123' }));
      expect(state.user).toEqual(user);
      expect(state.token).toBe('token-123');
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
      expect(localStorage.setItem).toHaveBeenCalledWith('auth_user', JSON.stringify(user));
      expect(localStorage.setItem).toHaveBeenCalledWith('auth_token', 'token-123');
    });

    it('should handle loginFailure', () => {
      const state = reducer(undefined, loginFailure('Login failed'));
      expect(state.user).toBeNull();
      expect(state.token).toBeNull();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBe('Login failed');
    });

    it('should handle logout', () => {
      // Set up initial state with user and token
      const user: AuthUser = { id: '1', email: 'test@example.com' };
      const stateWithAuth = reducer(undefined, loginSuccess({ user, token: 'token-123' }));

      // Now logout
      const state = reducer(stateWithAuth, logout());
      expect(state.user).toBeNull();
      expect(state.token).toBeNull();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
      expect(localStorage.removeItem).toHaveBeenCalledWith('auth_user');
      expect(localStorage.removeItem).toHaveBeenCalledWith('auth_token');
    });
  });
});
