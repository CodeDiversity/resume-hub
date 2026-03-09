import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as resumesModule from '@/services/resumes';

const mockResume = {
  id: 'resume-123',
  name: 'My Resume',
  jobId: 'job-123',
  job: {
    id: 'job-123',
    company: 'Tech Corp',
    title: 'Software Engineer',
  },
  selectedBullets: ['bullet-1', 'bullet-2'],
  sections: [
    { title: 'Experience', bulletIds: ['bullet-1'] },
    { title: 'Skills', bulletIds: ['bullet-2'] },
  ],
  createdAt: '2024-01-15T00:00:00.000Z',
  updatedAt: '2024-01-15T00:00:00.000Z',
};

describe('resumes service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', vi.fn());
    localStorage.clear();
  });

  describe('getResumes', () => {
    it('should fetch resumes successfully', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => [mockResume],
      } as Response);

      const result = await resumesModule.getResumes();

      expect(result).toEqual([mockResume]);
      expect(fetch).toHaveBeenCalled();
    });

    it('should throw error if response is not ok', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to fetch resumes' }),
      } as Response);

      await expect(resumesModule.getResumes()).rejects.toThrow('Failed to fetch resumes');
    });
  });

  describe('getResume', () => {
    it('should fetch single resume by id', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResume,
      } as Response);

      const result = await resumesModule.getResume('resume-123');

      expect(result).toEqual(mockResume);
      expect(fetch).toHaveBeenCalled();
    });

    it('should throw error if resume not found', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to fetch resume' }),
      } as Response);

      await expect(resumesModule.getResume('non-existent')).rejects.toThrow(
        'Failed to fetch resume',
      );
    });
  });

  describe('createResume', () => {
    it('should create a new resume', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResume,
      } as Response);

      const result = await resumesModule.createResume({
        name: 'My Resume',
        jobId: 'job-123',
      });

      expect(result).toEqual(mockResume);
      expect(fetch).toHaveBeenCalled();
    });

    it('should throw error if creation fails', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to create resume' }),
      } as Response);

      await expect(
        resumesModule.createResume({ name: 'My Resume' }),
      ).rejects.toThrow('Failed to create resume');
    });
  });

  describe('updateResume', () => {
    it('should update an existing resume', async () => {
      const updatedResume = { ...mockResume, name: 'Updated Resume' };
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => updatedResume,
      } as Response);

      const result = await resumesModule.updateResume('resume-123', {
        name: 'Updated Resume',
        isPublic: false,
      });

      expect(result).toEqual(updatedResume);
      expect(fetch).toHaveBeenCalled();
    });

    it('should update bullet selection', async () => {
      const updatedResume = {
        ...mockResume,
        selectedBullets: ['bullet-1', 'bullet-2', 'bullet-3'],
      };
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => updatedResume,
      } as Response);

      const result = await resumesModule.updateResume('resume-123', {
        selectedBullets: ['bullet-1', 'bullet-2', 'bullet-3'],
        isPublic: false,
      });

      expect(result).toEqual(updatedResume);
    });

    it('should throw error if update fails', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to update resume' }),
      } as Response);

      await expect(
        resumesModule.updateResume('resume-123', { name: 'New Name', isPublic: false }),
      ).rejects.toThrow('Failed to update resume');
    });
  });

  describe('deleteResume', () => {
    it('should delete a resume', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
      } as Response);

      await resumesModule.deleteResume('resume-123');

      expect(fetch).toHaveBeenCalled();
    });

    it('should throw error if deletion fails', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to delete resume' }),
      } as Response);

      await expect(resumesModule.deleteResume('resume-123')).rejects.toThrow(
        'Failed to delete resume',
      );
    });
  });
});
