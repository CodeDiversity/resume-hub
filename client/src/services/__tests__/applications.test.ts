import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as applicationsModule from '@/services/applications';

const mockApplication = {
  id: 'app-123',
  jobId: 'job-123',
  job: {
    id: 'job-123',
    company: 'Tech Corp',
    title: 'Software Engineer',
  },
  resumeId: 'resume-123',
  stage: 'APPLIED',
  notes: 'Initial application',
  appliedDate: '2024-01-15',
  userId: 'user-123',
  createdAt: '2024-01-15T00:00:00.000Z',
  updatedAt: '2024-01-15T00:00:00.000Z',
};

describe('applications service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', vi.fn());
    localStorage.clear();
  });

  describe('getApplications', () => {
    it('should fetch applications successfully', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => [mockApplication],
      } as Response);

      const result = await applicationsModule.getApplications();

      expect(result).toEqual([mockApplication]);
      expect(fetch).toHaveBeenCalled();
    });

    it('should fetch applications filtered by stage', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => [mockApplication],
      } as Response);

      const result = await applicationsModule.getApplications('APPLIED');

      expect(result).toEqual([mockApplication]);
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3001/applications?stage=APPLIED',
        expect.any(Object),
      );
    });

    it('should throw error if response is not ok', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to fetch applications' }),
      } as Response);

      await expect(applicationsModule.getApplications()).rejects.toThrow(
        'Failed to fetch applications',
      );
    });
  });

  describe('getApplication', () => {
    it('should fetch single application by id', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockApplication,
      } as Response);

      const result = await applicationsModule.getApplication('app-123');

      expect(result).toEqual(mockApplication);
      expect(fetch).toHaveBeenCalled();
    });

    it('should throw error if application not found', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to fetch application' }),
      } as Response);

      await expect(applicationsModule.getApplication('non-existent')).rejects.toThrow(
        'Failed to fetch application',
      );
    });
  });

  describe('createApplication', () => {
    it('should create a new application', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockApplication,
      } as Response);

      const result = await applicationsModule.createApplication({
        jobId: 'job-123',
        stage: 'APPLIED',
        appliedDate: '2024-01-15',
      });

      expect(result).toEqual(mockApplication);
      expect(fetch).toHaveBeenCalled();
    });

    it('should throw error if creation fails', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to create application' }),
      } as Response);

      await expect(
        applicationsModule.createApplication({
          jobId: 'job-123',
          stage: 'APPLIED',
          appliedDate: '2024-01-15',
        }),
      ).rejects.toThrow('Failed to create application');
    });
  });

  describe('updateApplication', () => {
    it('should update an existing application', async () => {
      const updatedApplication = { ...mockApplication, stage: 'INTERVIEW' as const };
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => updatedApplication,
      } as Response);

      const result = await applicationsModule.updateApplication('app-123', {
        stage: 'INTERVIEW',
      });

      expect(result).toEqual(updatedApplication);
      expect(fetch).toHaveBeenCalled();
    });

    it('should throw error if update fails', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to update application' }),
      } as Response);

      await expect(
        applicationsModule.updateApplication('app-123', { stage: 'INTERVIEW' }),
      ).rejects.toThrow('Failed to update application');
    });
  });

  describe('deleteApplication', () => {
    it('should delete an application', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
      } as Response);

      await applicationsModule.deleteApplication('app-123');

      expect(fetch).toHaveBeenCalled();
    });

    it('should throw error if deletion fails', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to delete application' }),
      } as Response);

      await expect(applicationsModule.deleteApplication('app-123')).rejects.toThrow(
        'Failed to delete application',
      );
    });
  });
});
