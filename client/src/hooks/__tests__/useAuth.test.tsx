import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { useAuth, useLogin, useRegister, useLogout } from '../useAuth';

// Mock the auth service
vi.mock('../../services/auth', () => ({
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  getStoredUser: vi.fn(),
  isAuthenticated: vi.fn(),
  getAuthHeader: vi.fn(),
}));

// Import the mocked functions
import {
  login as mockLogin,
  register as mockRegister,
  logout as mockLogout,
  getStoredUser as mockGetStoredUser,
  isAuthenticated as mockIsAuthenticated,
  getAuthHeader as mockGetAuthHeader,
} from '../../services/auth';

describe('useAuth hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe('initialization', () => {
    it('should initialize with null user when not authenticated', async () => {
      mockGetStoredUser.mockReturnValue(null);
      mockIsAuthenticated.mockReturnValue(false);

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });

    it('should initialize with stored user when authenticated', async () => {
      const storedUser = { id: 'user-1', email: 'test@example.com' };
      mockGetStoredUser.mockReturnValue(storedUser);
      mockIsAuthenticated.mockReturnValue(true);

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.user).toEqual(storedUser);
      expect(result.current.isAuthenticated).toBe(true);
    });
  });

  describe('login', () => {
    it('should login successfully and set user', async () => {
      mockGetStoredUser.mockReturnValue(null);
      mockIsAuthenticated.mockReturnValue(false);

      const user = { id: 'user-1', email: 'test@example.com' };
      mockLogin.mockResolvedValueOnce({ access_token: 'token', user });

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await act(async () => {
        await result.current.login({ email: 'test@example.com', password: 'password' });
      });

      await waitFor(() => {
        expect(result.current.user).toEqual(user);
      });
    });

    it('should set error on login failure', async () => {
      mockGetStoredUser.mockReturnValue(null);
      mockIsAuthenticated.mockReturnValue(false);

      mockLogin.mockRejectedValueOnce(new Error('Invalid credentials'));

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await act(async () => {
        try {
          await result.current.login({ email: 'test@example.com', password: 'wrong' });
        } catch (e) {
          // Expected to throw
        }
      });

      await waitFor(() => {
        expect(result.current.error).toBe('Invalid credentials');
      });
    });
  });

  describe('register', () => {
    it('should register successfully and set user', async () => {
      mockGetStoredUser.mockReturnValue(null);
      mockIsAuthenticated.mockReturnValue(false);

      const user = { id: 'user-2', email: 'new@example.com' };
      mockRegister.mockResolvedValueOnce({ access_token: 'token', user });

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await act(async () => {
        await result.current.register({ email: 'new@example.com', password: 'password' });
      });

      await waitFor(() => {
        expect(result.current.user).toEqual(user);
      });
    });

    it('should set error on registration failure', async () => {
      mockGetStoredUser.mockReturnValue(null);
      mockIsAuthenticated.mockReturnValue(false);

      mockRegister.mockRejectedValueOnce(new Error('Email already exists'));

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await act(async () => {
        try {
          await result.current.register({ email: 'exists@example.com', password: 'password' });
        } catch (e) {
          // Expected to throw
        }
      });

      await waitFor(() => {
        expect(result.current.error).toBe('Email already exists');
      });
    });
  });

  describe('logout', () => {
    it('should logout and clear user', async () => {
      const storedUser = { id: 'user-1', email: 'test@example.com' };
      mockGetStoredUser.mockReturnValue(storedUser);
      mockIsAuthenticated.mockReturnValue(true);
      mockLogout.mockImplementation(() => {});

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.logout();
      });

      expect(mockLogout).toHaveBeenCalled();
      expect(result.current.user).toBeNull();
    });
  });

  describe('getAuthHeader', () => {
    it('should return auth header', async () => {
      mockGetStoredUser.mockReturnValue(null);
      mockIsAuthenticated.mockReturnValue(false);
      mockGetAuthHeader.mockReturnValue({ Authorization: 'Bearer token' });

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      const header = result.current.getAuthHeader();

      expect(header).toEqual({ Authorization: 'Bearer token' });
    });
  });
});

describe('useLogin hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockGetStoredUser.mockReturnValue(null);
    mockIsAuthenticated.mockReturnValue(false);
  });

  it('should return login function from useAuth', async () => {
    const user = { id: 'user-1', email: 'test@example.com' };
    mockLogin.mockResolvedValueOnce({ access_token: 'token', user });

    const { result } = renderHook(() => useLogin());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.login({ email: 'test@example.com', password: 'password' });
    });

    expect(mockLogin).toHaveBeenCalled();
  });

  it('should expose isLoading and error', async () => {
    mockLogin.mockRejectedValueOnce(new Error('Failed'));

    const { result } = renderHook(() => useLogin());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      try {
        await result.current.login({ email: 'test@example.com', password: 'wrong' });
      } catch (e) {
        // Expected
      }
    });

    await waitFor(() => {
      expect(result.current.error).toBe('Failed');
    });
  });
});

describe('useRegister hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockGetStoredUser.mockReturnValue(null);
    mockIsAuthenticated.mockReturnValue(false);
  });

  it('should return register function from useAuth', async () => {
    const user = { id: 'user-1', email: 'test@example.com' };
    mockRegister.mockResolvedValueOnce({ access_token: 'token', user });

    const { result } = renderHook(() => useRegister());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.register({ email: 'test@example.com', password: 'password' });
    });

    expect(mockRegister).toHaveBeenCalled();
  });
});

describe('useLogout hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockGetStoredUser.mockReturnValue(null);
    mockIsAuthenticated.mockReturnValue(false);
    mockLogout.mockImplementation(() => {});
  });

  it('should return logout function from useAuth', async () => {
    const { result } = renderHook(() => useLogout());

    await waitFor(() => {
      expect(result.current.logout).toBeDefined();
    });

    act(() => {
      result.current.logout();
    });

    expect(mockLogout).toHaveBeenCalled();
  });
});
