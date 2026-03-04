import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as jobsModule from '@/services/jobs';

const mockJob = {
  id: 'job-123',
  company: 'Tech Corp',
  title: 'Software Engineer',
  location: 'San Francisco',
  remoteStatus: 'REMOTE',
  jobDescription: 'Looking for a React developer',
  jobUrl: 'https://example.com/job',
  dateFound: '2024-01-01',
  userId: 'user-123',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

describe('jobs service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', vi.fn());
    localStorage.clear();
  });

  describe('getJobs', () => {
    it('should fetch jobs successfully', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => [mockJob],
      } as Response);

      const result = await jobsModule.getJobs();

      expect(result).toEqual([mockJob]);
      expect(fetch).toHaveBeenCalled();
    });

    it('should throw error if response is not ok', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to fetch jobs' }),
      } as Response);

      await expect(jobsModule.getJobs()).rejects.toThrow('Failed to fetch jobs');
    });
  });

  describe('getJob', () => {
    it('should fetch single job by id', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockJob,
      } as Response);

      const result = await jobsModule.getJob('job-123');

      expect(result).toEqual(mockJob);
      expect(fetch).toHaveBeenCalled();
    });

    it('should throw error if job not found', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to fetch job' }),
      } as Response);

      await expect(jobsModule.getJob('non-existent')).rejects.toThrow('Failed to fetch job');
    });
  });

  describe('createJob', () => {
    it('should create a new job', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockJob,
      } as Response);

      const result = await jobsModule.createJob({
        company: 'Tech Corp',
        title: 'Software Engineer',
      });

      expect(result).toEqual(mockJob);
      expect(fetch).toHaveBeenCalled();
    });

    it('should throw error if creation fails', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to create job' }),
      } as Response);

      await expect(
        jobsModule.createJob({ company: 'Tech Corp', title: 'Engineer' }),
      ).rejects.toThrow('Failed to create job');
    });
  });

  describe('updateJob', () => {
    it('should update an existing job', async () => {
      const updatedJob = { ...mockJob, title: 'Senior Engineer' };
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => updatedJob,
      } as Response);

      const result = await jobsModule.updateJob('job-123', { title: 'Senior Engineer' });

      expect(result).toEqual(updatedJob);
      expect(fetch).toHaveBeenCalled();
    });

    it('should throw error if update fails', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to update job' }),
      } as Response);

      await expect(
        jobsModule.updateJob('job-123', { title: 'Senior' }),
      ).rejects.toThrow('Failed to update job');
    });
  });

  describe('deleteJob', () => {
    it('should delete a job', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
      } as Response);

      await jobsModule.deleteJob('job-123');

      expect(fetch).toHaveBeenCalled();
    });

    it('should throw error if deletion fails', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to delete job' }),
      } as Response);

      await expect(jobsModule.deleteJob('job-123')).rejects.toThrow('Failed to delete job');
    });
  });
});
