import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as applicationsModule from '../../services/applications';
import {
  useApplications,
  useApplication,
  useCreateApplication,
  useUpdateApplication,
  useDeleteApplication,
  useUpdateApplicationStage,
} from '../useApplications';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

vi.mock('../../services/applications');

const mockApplication = {
  id: 'app-123',
  jobId: 'job-123',
  job: {
    id: 'job-123',
    company: 'Tech Corp',
    title: 'Software Engineer',
  },
  resumeId: 'resume-123',
  stage: 'APPLIED' as const,
  notes: 'Initial application',
  appliedDate: '2024-01-15',
  userId: 'user-123',
  createdAt: '2024-01-15T00:00:00.000Z',
  updatedAt: '2024-01-15T00:00:00.000Z',
};

describe('useApplications', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const wrapper = createWrapper();

  it('should fetch applications on mount', async () => {
    vi.mocked(applicationsModule.getApplications).mockResolvedValueOnce([mockApplication]);

    const { result } = renderHook(() => useApplications(), { wrapper });

    expect(applicationsModule.getApplications).toHaveBeenCalled();

    await waitFor(() => {
      expect(result.current.data).toEqual([mockApplication]);
    });
  });

  it('should fetch applications filtered by stage', async () => {
    vi.mocked(applicationsModule.getApplications).mockResolvedValueOnce([mockApplication]);

    const { result } = renderHook(() => useApplications('INTERVIEW'), { wrapper });

    expect(applicationsModule.getApplications).toHaveBeenCalledWith('INTERVIEW');

    await waitFor(() => {
      expect(result.current.data).toEqual([mockApplication]);
    });
  });

  it('should handle error', async () => {
    vi.mocked(applicationsModule.getApplications).mockRejectedValueOnce(new Error('Failed'));

    const { result } = renderHook(() => useApplications(), { wrapper });

    await waitFor(() => {
      expect(result.current.error).toBeTruthy();
    });
  });
});

describe('useApplication', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const wrapper = createWrapper();

  it('should fetch single application on mount', async () => {
    vi.mocked(applicationsModule.getApplication).mockResolvedValueOnce(mockApplication);

    const { result } = renderHook(() => useApplication('app-123'), { wrapper });

    expect(applicationsModule.getApplication).toHaveBeenCalledWith('app-123');

    await waitFor(() => {
      expect(result.current.data).toEqual(mockApplication);
    });
  });

  it('should handle error', async () => {
    vi.mocked(applicationsModule.getApplication).mockRejectedValueOnce(new Error('Not found'));

    const { result } = renderHook(() => useApplication('app-123'), { wrapper });

    await waitFor(() => {
      expect(result.current.error).toBeTruthy();
    });
  });
});

describe('useCreateApplication', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const wrapper = createWrapper();

  it('should create application successfully', async () => {
    vi.mocked(applicationsModule.createApplication).mockResolvedValueOnce(mockApplication);

    const { result } = renderHook(() => useCreateApplication(), { wrapper });

    result.current.mutate({
      jobId: 'job-123',
      stage: 'APPLIED',
      appliedDate: '2024-01-15',
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(applicationsModule.createApplication).toHaveBeenCalledWith({
      jobId: 'job-123',
      stage: 'APPLIED',
      appliedDate: '2024-01-15',
    });
  });

  it('should handle error', async () => {
    vi.mocked(applicationsModule.createApplication).mockRejectedValueOnce(new Error('Failed'));

    const { result } = renderHook(() => useCreateApplication(), { wrapper });

    result.current.mutate({
      jobId: 'job-123',
      stage: 'APPLIED',
      appliedDate: '2024-01-15',
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});

describe('useUpdateApplication', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const wrapper = createWrapper();

  it('should update application successfully', async () => {
    const updatedApplication = { ...mockApplication, stage: 'INTERVIEW' as const };
    vi.mocked(applicationsModule.updateApplication).mockResolvedValueOnce(updatedApplication);

    const { result } = renderHook(() => useUpdateApplication(), { wrapper });

    result.current.mutate({
      id: 'app-123',
      data: { stage: 'INTERVIEW' },
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(applicationsModule.updateApplication).toHaveBeenCalledWith('app-123', {
      stage: 'INTERVIEW',
    });
  });

  it('should handle error', async () => {
    vi.mocked(applicationsModule.updateApplication).mockRejectedValueOnce(new Error('Failed'));

    const { result } = renderHook(() => useUpdateApplication(), { wrapper });

    result.current.mutate({
      id: 'app-123',
      data: { stage: 'INTERVIEW' },
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});

describe('useDeleteApplication', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const wrapper = createWrapper();

  it('should delete application successfully', async () => {
    vi.mocked(applicationsModule.deleteApplication).mockResolvedValueOnce(undefined);

    const { result } = renderHook(() => useDeleteApplication(), { wrapper });

    result.current.mutate('app-123');

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(applicationsModule.deleteApplication).toHaveBeenCalledWith('app-123');
  });

  it('should handle error', async () => {
    vi.mocked(applicationsModule.deleteApplication).mockRejectedValueOnce(new Error('Failed'));

    const { result } = renderHook(() => useDeleteApplication(), { wrapper });

    result.current.mutate('app-123');

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});

describe('useUpdateApplicationStage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const wrapper = createWrapper();

  it('should update application stage successfully', async () => {
    const updatedApplication = { ...mockApplication, stage: 'INTERVIEW' as const };
    vi.mocked(applicationsModule.updateApplication).mockResolvedValueOnce(updatedApplication);

    const { result } = renderHook(() => useUpdateApplicationStage(), { wrapper });

    result.current.mutate({
      id: 'app-123',
      stage: 'INTERVIEW',
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(applicationsModule.updateApplication).toHaveBeenCalledWith('app-123', {
      stage: 'INTERVIEW',
    });
  });

  it('should handle error', async () => {
    vi.mocked(applicationsModule.updateApplication).mockRejectedValueOnce(new Error('Failed'));

    const { result } = renderHook(() => useUpdateApplicationStage(), { wrapper });

    result.current.mutate({
      id: 'app-123',
      stage: 'INTERVIEW',
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});
