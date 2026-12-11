import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockUser = {
  id: 'user-123',
  email: 'person@example.com',
};

const mockUpdatedUser = {
  ...mockUser,
  email: 'newemail@example.com',
};

describe('settings service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', vi.fn());
    localStorage.clear();
  });

  describe('updateEmail', () => {
    it('patches email with current password and returns updated user', async () => {
      vi.spyOn(localStorage, 'getItem').mockReturnValue('token-123');
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockUpdatedUser,
      } as Response);

      const { updateEmail } = await import('@/services/settings');
      const result = await updateEmail({
        newEmail: 'newemail@example.com',
        currentPassword: 'Password1',
      });

      expect(result).toEqual(mockUpdatedUser);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringMatching(/\/users\/me\/email$/),
        expect.objectContaining({
          method: 'PATCH',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            Authorization: 'Bearer token-123',
          }),
          body: JSON.stringify({
            newEmail: 'newemail@example.com',
            currentPassword: 'Password1',
          }),
        }),
      );
    });

    it('throws validation error when email format is invalid', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({ message: 'Please enter a valid email address' }),
      } as Response);

      const { updateEmail } = await import('@/services/settings');

      await expect(
        updateEmail({
          newEmail: 'invalid-email',
          currentPassword: 'Password1',
        }),
      ).rejects.toThrow('Please enter a valid email address');
    });

    it('throws unauthorized error when current password is incorrect', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({ message: 'Current password is incorrect' }),
      } as Response);

      const { updateEmail } = await import('@/services/settings');

      await expect(
        updateEmail({
          newEmail: 'newemail@example.com',
          currentPassword: 'WrongPassword1',
        }),
      ).rejects.toThrow('Current password is incorrect');
    });

    it('throws conflict error when new email is already in use', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 409,
        json: async () => ({ message: 'This email is already in use' }),
      } as Response);

      const { updateEmail } = await import('@/services/settings');

      await expect(
        updateEmail({
          newEmail: 'taken@example.com',
          currentPassword: 'Password1',
        }),
      ).rejects.toThrow('This email is already in use');
    });

    it('throws fallback message when response is not JSON', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => {
          throw new Error('bad json');
        },
      } as unknown as Response);

      const { updateEmail } = await import('@/services/settings');

      await expect(
        updateEmail({
          newEmail: 'newemail@example.com',
          currentPassword: 'Password1',
        }),
      ).rejects.toThrow('Failed to update email');
    });
  });
});
