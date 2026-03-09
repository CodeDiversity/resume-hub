import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as profileModule from '@/services/profile';

const mockProfile = {
  id: 'user-123',
  email: 'person@example.com',
  fullName: 'Taylor Person',
  phone: '555-0100',
  city: 'San Francisco',
  state: 'CA',
  linkedInUrl: 'https://www.linkedin.com/in/taylor',
  portfolioUrl: 'https://portfolio.example.com',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z',
};

describe('profile service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', vi.fn());
    localStorage.clear();
  });

  describe('getProfile', () => {
    it('fetches the current user profile with auth headers', async () => {
      vi.spyOn(localStorage, 'getItem').mockReturnValue('token-123');
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockProfile,
      } as Response);

      const result = await profileModule.getProfile();

      expect(result).toEqual(mockProfile);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringMatching(/\/users\/me$/),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer token-123',
          }),
        }),
      );
    });

    it('throws response message when profile fetch fails', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to fetch profile' }),
      } as Response);

      await expect(profileModule.getProfile()).rejects.toThrow('Failed to fetch profile');
    });
  });

  describe('updateProfile', () => {
    it('patches profile fields and returns updated profile', async () => {
      const payload = {
        fullName: 'Updated Name',
        city: 'New York',
        state: 'NY',
        linkedInUrl: 'https://www.linkedin.com/in/updated',
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ...mockProfile, ...payload, updatedAt: '2026-01-03T00:00:00.000Z' }),
      } as Response);

      const result = await profileModule.updateProfile(payload);

      expect(result.fullName).toBe('Updated Name');
      expect(result.city).toBe('New York');
      expect(result.state).toBe('NY');
      expect(fetch).toHaveBeenCalledWith(
        expect.stringMatching(/\/users\/me$/),
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify(payload),
        }),
      );
    });

    it('throws fallback message when update response is not JSON', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => {
          throw new Error('bad json');
        },
      } as unknown as Response);

      await expect(profileModule.updateProfile({ fullName: 'Name' })).rejects.toThrow(
        'Failed to update profile',
      );
    });
  });
});
