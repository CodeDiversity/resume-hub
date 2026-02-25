import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import * as bulletsModule from '../../services/bullets';
import { useBullets, useBullet, useCreateBullet, useUpdateBullet, useDeleteBullet, useBulletTemplates } from '../useBullets';

vi.mock('../../services/bullets');

const mockBullet = {
  id: 'bullet-123',
  text: 'Built React app',
  strength: 4,
  userId: 'user-123',
  tags: [{ id: 'tag-1', name: 'React' }],
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

const mockTemplate = {
  id: 'tpl-1',
  name: 'Achievement',
  category: 'impact',
  actionPrompt: '[verb] something',
  resultPrompt: 'resulting in [result]',
  metricsPrompt: 'by [metrics]',
  createdAt: '2024-01-01T00:00:00.000Z',
};

describe('useBullets', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch bullets on mount', async () => {
    vi.mocked(bulletsModule.getBullets).mockResolvedValueOnce([mockBullet]);

    const { result } = renderHook(() => useBullets());

    expect(bulletsModule.getBullets).toHaveBeenCalledWith(undefined);

    await waitFor(() => {
      expect(result.current.bullets).toEqual([mockBullet]);
    });
  });

  it('should fetch bullets with tag filters', async () => {
    vi.mocked(bulletsModule.getBullets).mockResolvedValueOnce([mockBullet]);

    const { result } = renderHook(() => useBullets(['React']));

    expect(bulletsModule.getBullets).toHaveBeenCalledWith(['React']);

    await waitFor(() => {
      expect(result.current.bullets).toEqual([mockBullet]);
    });
  });

  it('should handle error', async () => {
    vi.mocked(bulletsModule.getBullets).mockRejectedValueOnce(new Error('Failed'));

    const { result } = renderHook(() => useBullets());

    await waitFor(() => {
      expect(result.current.error).toBe('Failed');
    });
  });

  it('should provide refetch function', async () => {
    vi.mocked(bulletsModule.getBullets).mockResolvedValue([mockBullet]);

    const { result } = renderHook(() => useBullets());

    await waitFor(() => {
      expect(result.current.bullets).toEqual([mockBullet]);
    });

    vi.clearAllMocks();
    vi.mocked(bulletsModule.getBullets).mockResolvedValueOnce([]);

    result.current.refetch();

    expect(bulletsModule.getBullets).toHaveBeenCalled();
  });
});

describe('useBullet', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch single bullet on mount', async () => {
    vi.mocked(bulletsModule.getBullet).mockResolvedValueOnce(mockBullet);

    const { result } = renderHook(() => useBullet('bullet-123'));

    expect(bulletsModule.getBullet).toHaveBeenCalledWith('bullet-123');

    await waitFor(() => {
      expect(result.current.bullet).toEqual(mockBullet);
    });
  });

  it('should handle error', async () => {
    vi.mocked(bulletsModule.getBullet).mockRejectedValueOnce(new Error('Not found'));

    const { result } = renderHook(() => useBullet('bullet-123'));

    await waitFor(() => {
      expect(result.current.error).toBe('Not found');
    });
  });
});

describe('useCreateBullet', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create bullet', async () => {
    vi.mocked(bulletsModule.createBullet).mockResolvedValueOnce(mockBullet);

    const { result } = renderHook(() => useCreateBullet());

    const bullet = await result.current.create({ text: 'Test', strength: 3 });

    expect(bullet).toEqual(mockBullet);
    expect(bulletsModule.createBullet).toHaveBeenCalledWith({ text: 'Test', strength: 3 });
  });

  it('should handle error', async () => {
    vi.mocked(bulletsModule.createBullet).mockRejectedValueOnce(new Error('Failed'));

    const { result } = renderHook(() => useCreateBullet());

    const bullet = await result.current.create({ text: 'Test' });

    expect(bullet).toBeNull();
  });
});

describe('useUpdateBullet', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should update bullet', async () => {
    vi.mocked(bulletsModule.updateBullet).mockResolvedValueOnce(mockBullet);

    const { result } = renderHook(() => useUpdateBullet());

    const bullet = await result.current.update('bullet-123', { text: 'Updated' });

    expect(bullet).toEqual(mockBullet);
    expect(bulletsModule.updateBullet).toHaveBeenCalledWith('bullet-123', { text: 'Updated' });
  });

  it('should handle error', async () => {
    vi.mocked(bulletsModule.updateBullet).mockRejectedValueOnce(new Error('Failed'));

    const { result } = renderHook(() => useUpdateBullet());

    const bullet = await result.current.update('bullet-123', { text: 'Test' });

    expect(bullet).toBeNull();
  });
});

describe('useDeleteBullet', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should delete bullet', async () => {
    vi.mocked(bulletsModule.deleteBullet).mockResolvedValueOnce(undefined);

    const { result } = renderHook(() => useDeleteBullet());

    const success = await result.current.remove('bullet-123');

    expect(success).toBe(true);
    expect(bulletsModule.deleteBullet).toHaveBeenCalledWith('bullet-123');
  });

  it('should handle error', async () => {
    vi.mocked(bulletsModule.deleteBullet).mockRejectedValueOnce(new Error('Failed'));

    const { result } = renderHook(() => useDeleteBullet());

    const success = await result.current.remove('bullet-123');

    expect(success).toBe(false);
  });
});

describe('useBulletTemplates', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch templates on mount', async () => {
    vi.mocked(bulletsModule.getTemplates).mockResolvedValueOnce([mockTemplate]);

    const { result } = renderHook(() => useBulletTemplates());

    expect(bulletsModule.getTemplates).toHaveBeenCalled();

    await waitFor(() => {
      expect(result.current.templates).toEqual([mockTemplate]);
    });
  });

  it('should handle error', async () => {
    vi.mocked(bulletsModule.getTemplates).mockRejectedValueOnce(new Error('Failed'));

    const { result } = renderHook(() => useBulletTemplates());

    await waitFor(() => {
      expect(result.current.error).toBe('Failed');
    });
  });
});
