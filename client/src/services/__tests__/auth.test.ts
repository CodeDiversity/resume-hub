import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  login,
  register,
  logout,
  getToken,
  getStoredUser,
  isAuthenticated,
  getAuthHeader,
} from '@/services/auth';

// Mock fetch
globalThis.fetch = vi.fn();

describe('auth service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(window.localStorage, 'clear').mockImplementation(() => undefined);
  });

  describe('login', () => {
    it('should successfully login and store token and user', async () => {
      const mockResponse = {
        access_token: 'mock-token-123',
        user: { id: 'user-1', email: 'test@example.com' },
      };
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await login({ email: 'test@example.com', password: 'password123' });

      expect(result).toEqual(mockResponse);
      expect(localStorage.setItem).toHaveBeenCalledWith('auth_token', 'mock-token-123');
      expect(localStorage.setItem).toHaveBeenCalledWith(
        'auth_user',
        JSON.stringify(mockResponse.user),
      );
    });

    it('should throw error on failed login', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({ message: 'Invalid credentials' }),
      } as Response);

      await expect(login({ email: 'bad@example.com', password: 'wrong' })).rejects.toThrow(
        'Invalid credentials',
      );
    });
  });

  describe('register', () => {
    it('should successfully register and store token and user', async () => {
      const mockResponse = {
        access_token: 'mock-token-456',
        user: { id: 'user-2', email: 'new@example.com' },
      };
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await register({
        email: 'new@example.com',
        password: 'password123',
      });

      expect(result).toEqual(mockResponse);
      expect(localStorage.setItem).toHaveBeenCalledWith('auth_token', 'mock-token-456');
    });

    it('should throw error on failed registration', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({ message: 'Email already in use' }),
      } as Response);

      await expect(register({ email: 'exists@example.com', password: 'password123' })).rejects.toThrow(
        'Email already in use'
      );
    });
  });

  describe('logout', () => {
    it('should remove token and user from localStorage', () => {
      vi.spyOn(window.localStorage, 'getItem').mockImplementation((key: string) => {
        if (key === 'auth_token') return 'some-token';
        if (key === 'auth_user') return JSON.stringify({ id: '1', email: 'test@example.com' });
        return null;
      });

      logout();

      expect(localStorage.removeItem).toHaveBeenCalledWith('auth_token');
      expect(localStorage.removeItem).toHaveBeenCalledWith('auth_user');
    });
  });

  describe('getToken', () => {
    it('should return token from localStorage', () => {
      vi.spyOn(window.localStorage, 'getItem').mockReturnValue('my-token');

      const token = getToken();

      expect(token).toBe('my-token');
      expect(localStorage.getItem).toHaveBeenCalledWith('auth_token');
    });

    it('should return null when no token exists', () => {
      vi.spyOn(window.localStorage, 'getItem').mockReturnValue(null);

      const token = getToken();

      expect(token).toBeNull();
    });
  });

  describe('getStoredUser', () => {
    const user = { id: '1', email: 'test@example.com', firstName: 'Test', lastName: 'User' };

    it('should parse and return user from localStorage', () => {
      vi.spyOn(window.localStorage, 'getItem').mockReturnValue(JSON.stringify(user));

      const result = getStoredUser();

      expect(result).toEqual(user);
      expect(localStorage.getItem).toHaveBeenCalledWith('auth_user');
    });

    it('should return null when no user exists', () => {
      vi.spyOn(window.localStorage, 'getItem').mockReturnValue(null);

      const result = getStoredUser();

      expect(result).toBeNull();
    });

    it('should return null when stored user is invalid JSON', () => {
      vi.spyOn(window.localStorage, 'getItem').mockReturnValue('invalid-json');

      const result = getStoredUser();

      expect(result).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when token exists', () => {
      vi.spyOn(window.localStorage, 'getItem').mockReturnValue('some-token');

      const result = isAuthenticated();

      expect(result).toBe(true);
    });

    it('should return false when no token exists', () => {
      vi.spyOn(window.localStorage, 'getItem').mockReturnValue(null);

      const result = isAuthenticated();

      expect(result).toBe(false);
    });
  });

  describe('getAuthHeader', () => {
    it('should return Authorization header when token exists', () => {
      vi.spyOn(window.localStorage, 'getItem').mockReturnValue('my-bearer-token');

      const header = getAuthHeader();

      expect(header).toEqual({ Authorization: 'Bearer my-bearer-token' });
    });

    it('should return empty object when no token exists', () => {
      vi.spyOn(window.localStorage, 'getItem').mockReturnValue(null);

      const header = getAuthHeader();

      expect(header).toEqual({});
    });
  });
});
