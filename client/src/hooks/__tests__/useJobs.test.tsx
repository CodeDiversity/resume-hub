import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import * as jobsModule from '../../services/jobs';
import { useJobs, useJob, useCreateJob, useUpdateJob, useDeleteJob } from '../useJobs';

vi.mock('../../services/jobs');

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

describe('useJobs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch jobs on mount', async () => {
    vi.mocked(jobsModule.getJobs).mockResolvedValueOnce([mockJob]);

    const { result } = renderHook(() => useJobs());

    expect(jobsModule.getJobs).toHaveBeenCalled();

    await waitFor(() => {
      expect(result.current.jobs).toEqual([mockJob]);
    });
  });

  it('should handle error', async () => {
    vi.mocked(jobsModule.getJobs).mockRejectedValueOnce(new Error('Failed'));

    const { result } = renderHook(() => useJobs());

    await waitFor(() => {
      expect(result.current.error).toBe('Failed');
    });
  });

  it('should provide refetch function', async () => {
    vi.mocked(jobsModule.getJobs).mockResolvedValue([mockJob]);

    const { result } = renderHook(() => useJobs());

    await waitFor(() => {
      expect(result.current.jobs).toEqual([mockJob]);
    });

    vi.clearAllMocks();
    vi.mocked(jobsModule.getJobs).mockResolvedValueOnce([]);

    result.current.refetch();

    expect(jobsModule.getJobs).toHaveBeenCalled();
  });
});

describe('useJob', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch single job on mount', async () => {
    vi.mocked(jobsModule.getJob).mockResolvedValueOnce(mockJob);

    const { result } = renderHook(() => useJob('job-123'));

    expect(jobsModule.getJob).toHaveBeenCalledWith('job-123');

    await waitFor(() => {
      expect(result.current.job).toEqual(mockJob);
    });
  });

  it('should handle error', async () => {
    vi.mocked(jobsModule.getJob).mockRejectedValueOnce(new Error('Not found'));

    const { result } = renderHook(() => useJob('job-123'));

    await waitFor(() => {
      expect(result.current.error).toBe('Not found');
    });
  });

  it('should provide refetch function', async () => {
    vi.mocked(jobsModule.getJob).mockResolvedValue(mockJob);

    const { result } = renderHook(() => useJob('job-123'));

    await waitFor(() => {
      expect(result.current.job).toEqual(mockJob);
    });

    vi.clearAllMocks();
    vi.mocked(jobsModule.getJob).mockResolvedValueOnce({ ...mockJob, title: 'Updated' });

    result.current.refetch();

    expect(jobsModule.getJob).toHaveBeenCalledWith('job-123');
  });
});

describe('useCreateJob', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create job successfully', async () => {
    vi.mocked(jobsModule.createJob).mockResolvedValueOnce(mockJob);

    const { result } = renderHook(() => useCreateJob());

    const job = await result.current.create({ company: 'Tech Corp', title: 'Engineer' });

    expect(job).toEqual(mockJob);
    expect(jobsModule.createJob).toHaveBeenCalledWith({
      company: 'Tech Corp',
      title: 'Engineer',
    });
  });

  it('should handle error', async () => {
    vi.mocked(jobsModule.createJob).mockRejectedValueOnce(new Error('Failed'));

    const { result } = renderHook(() => useCreateJob());

    const job = await result.current.create({ company: 'Tech Corp', title: 'Engineer' });

    expect(job).toBeNull();

    await waitFor(() => {
      expect(result.current.error).toBe('Failed');
    });
  });

  it('should set loading state', async () => {
    vi.mocked(jobsModule.createJob).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(mockJob), 100)),
    );

    const { result } = renderHook(() => useCreateJob());

    expect(result.current.loading).toBe(false);

    result.current.create({ company: 'Tech Corp', title: 'Engineer' });

    await waitFor(() => {
      expect(result.current.loading).toBe(true);
    });
  });
});

describe('useUpdateJob', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should update job successfully', async () => {
    const updatedJob = { ...mockJob, title: 'Senior Engineer' };
    vi.mocked(jobsModule.updateJob).mockResolvedValueOnce(updatedJob);

    const { result } = renderHook(() => useUpdateJob());

    const job = await result.current.update('job-123', { title: 'Senior Engineer' });

    expect(job).toEqual(updatedJob);
    expect(jobsModule.updateJob).toHaveBeenCalledWith('job-123', { title: 'Senior Engineer' });
  });

  it('should handle error', async () => {
    vi.mocked(jobsModule.updateJob).mockRejectedValueOnce(new Error('Failed'));

    const { result } = renderHook(() => useUpdateJob());

    const job = await result.current.update('job-123', { title: 'Senior' });

    expect(job).toBeNull();

    await waitFor(() => {
      expect(result.current.error).toBe('Failed');
    });
  });

  it('should set loading state', async () => {
    vi.mocked(jobsModule.updateJob).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(mockJob), 100)),
    );

    const { result } = renderHook(() => useUpdateJob());

    expect(result.current.loading).toBe(false);

    result.current.update('job-123', { title: 'Senior' });

    await waitFor(() => {
      expect(result.current.loading).toBe(true);
    });
  });
});

describe('useDeleteJob', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should delete job successfully', async () => {
    vi.mocked(jobsModule.deleteJob).mockResolvedValueOnce(undefined);

    const { result } = renderHook(() => useDeleteJob());

    const success = await result.current.remove('job-123');

    expect(success).toBe(true);
    expect(jobsModule.deleteJob).toHaveBeenCalledWith('job-123');
  });

  it('should handle error', async () => {
    vi.mocked(jobsModule.deleteJob).mockRejectedValueOnce(new Error('Failed'));

    const { result } = renderHook(() => useDeleteJob());

    const success = await result.current.remove('job-123');

    expect(success).toBe(false);

    await waitFor(() => {
      expect(result.current.error).toBe('Failed');
    });
  });

  it('should set loading state', async () => {
    vi.mocked(jobsModule.deleteJob).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(undefined), 100)),
    );

    const { result } = renderHook(() => useDeleteJob());

    expect(result.current.loading).toBe(false);

    result.current.remove('job-123');

    await waitFor(() => {
      expect(result.current.loading).toBe(true);
    });
  });
});
