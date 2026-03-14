import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getBullets,
  getBullet,
  createBullet,
  updateBullet,
  deleteBullet,
  getTemplates,
  createFromTemplate,
} from '@/services/bullets';

// Mock fetch
globalThis.fetch = vi.fn();

describe('bullets service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  const mockBullet = {
    id: 'bullet-123',
    text: 'Built React app',
    strength: 4,
    userId: 'user-123',
    tags: [{ id: 'tag-1', name: 'React' }],
    isAiOptimized: false,
    originalText: undefined,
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

  describe('getBullets', () => {
    it('should fetch all bullets', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => [mockBullet],
      } as Response);

      const result = await getBullets();

      expect(result).toEqual([mockBullet]);
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3001/bullets',
        expect.objectContaining({ headers: expect.any(Object) })
      );
    });

    it('should fetch bullets with tag filters', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => [mockBullet],
      } as Response);

      const result = await getBullets(['React', 'Node']);

      expect(result).toEqual([mockBullet]);
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3001/bullets?tags=React,Node',
        expect.any(Object)
      );
    });

    it('should throw error on failed fetch', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Unauthorized' }),
      } as Response);

      await expect(getBullets()).rejects.toThrow('Unauthorized');
    });
  });

  describe('getBullet', () => {
    it('should fetch a single bullet', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockBullet,
      } as Response);

      const result = await getBullet('bullet-123');

      expect(result).toEqual(mockBullet);
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3001/bullets/bullet-123',
        expect.any(Object)
      );
    });

    it('should throw error on failed fetch', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Not found' }),
      } as Response);

      await expect(getBullet('bullet-123')).rejects.toThrow('Not found');
    });
  });

  describe('createBullet', () => {
    it('should create a bullet', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockBullet,
      } as Response);

      const result = await createBullet({
        text: 'Built React app',
        strength: 4,
        tags: ['React'],
      });

      expect(result).toEqual(mockBullet);
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3001/bullets',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ text: 'Built React app', strength: 4, tags: ['React'] }),
        })
      );
    });

    it('should throw error on failed create', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Invalid data' }),
      } as Response);

      await expect(createBullet({ text: '' })).rejects.toThrow('Invalid data');
    });
  });

  describe('updateBullet', () => {
    it('should update a bullet', async () => {
      const updatedBullet = { ...mockBullet, text: 'Updated text' };
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => updatedBullet,
      } as Response);

      const result = await updateBullet('bullet-123', { text: 'Updated text' });

      expect(result).toEqual(updatedBullet);
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3001/bullets/bullet-123',
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify({ text: 'Updated text' }),
        })
      );
    });

    it('should update a bullet with isAiOptimized flag', async () => {
      const updatedBullet = { ...mockBullet, text: 'AI improved text', isAiOptimized: true, originalText: 'Original text' };
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => updatedBullet,
      } as Response);

      const result = await updateBullet('bullet-123', { text: 'AI improved text', isAiOptimized: true });

      expect(result.isAiOptimized).toBe(true);
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3001/bullets/bullet-123',
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify({ text: 'AI improved text', isAiOptimized: true }),
        })
      );
    });

    it('should throw error on failed update', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Not found' }),
      } as Response);

      await expect(updateBullet('bullet-123', { text: 'test' })).rejects.toThrow('Not found');
    });
  });

  describe('deleteBullet', () => {
    it('should delete a bullet', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
      } as Response);

      await expect(deleteBullet('bullet-123')).resolves.toBeUndefined();
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3001/bullets/bullet-123',
        expect.objectContaining({ method: 'DELETE' })
      );
    });

    it('should throw error on failed delete', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Not found' }),
      } as Response);

      await expect(deleteBullet('bullet-123')).rejects.toThrow('Not found');
    });
  });

  describe('getTemplates', () => {
    it('should fetch all templates', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => [mockTemplate],
      } as Response);

      const result = await getTemplates();

      expect(result).toEqual([mockTemplate]);
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3001/bullets/templates',
        expect.objectContaining({
          headers: { 'Content-Type': 'application/json' },
        })
      );
    });

    it('should throw error on failed fetch', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Failed to fetch' }),
      } as Response);

      await expect(getTemplates()).rejects.toThrow('Failed to fetch');
    });
  });

  describe('createFromTemplate', () => {
    it('should create a bullet from template', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockBullet,
      } as Response);

      const result = await createFromTemplate({
        templateId: 'tpl-1',
        action: 'Built',
        result: '20% increase',
        tags: ['React'],
      });

      expect(result).toEqual(mockBullet);
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3001/bullets/from-template',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            templateId: 'tpl-1',
            action: 'Built',
            result: '20% increase',
            tags: ['React'],
          }),
        })
      );
    });

    it('should throw error on failed create', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Template not found' }),
      } as Response);

      await expect(
        createFromTemplate({ templateId: 'invalid', action: 'test', result: 'test' })
      ).rejects.toThrow('Template not found');
    });
  });
});
