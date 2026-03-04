import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import * as parserModule from '@/services/parser';
import { useJDParser } from '@/hooks/useJDParser';

vi.mock('../../services/parser');

const mockAnalysis = {
  keywords: ['react', 'typescript', 'node'],
  responsibilities: ['Managed a team', 'Built React app'],
  coverageScore: 60,
  matchedKeywords: ['react', 'typescript'],
  missingKeywords: ['node'],
  bulletSuggestions: ['Demonstrated experience with node'],
};

describe('useJDParser', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('analyze', () => {
    it('should analyze job description successfully', async () => {
      vi.mocked(parserModule.analyzeJobDescription).mockResolvedValueOnce(mockAnalysis);

      const { result } = renderHook(() => useJDParser());

      const analysis = await result.current.analyze('job-123');

      expect(analysis).toEqual(mockAnalysis);
      expect(parserModule.analyzeJobDescription).toHaveBeenCalledWith('job-123');
    });

    it('should set analysis in state', async () => {
      vi.mocked(parserModule.analyzeJobDescription).mockResolvedValueOnce(mockAnalysis);

      const { result } = renderHook(() => useJDParser());

      await result.current.analyze('job-123');

      await waitFor(() => {
        expect(result.current.analysis).toEqual(mockAnalysis);
      });
    });

    it('should handle error', async () => {
      vi.mocked(parserModule.analyzeJobDescription).mockRejectedValueOnce(
        new Error('Analysis failed'),
      );

      const { result } = renderHook(() => useJDParser());

      const analysis = await result.current.analyze('job-123');

      expect(analysis).toBeNull();

      await waitFor(() => {
        expect(result.current.error).toBe('Analysis failed');
      });
    });

    it('should set loading state during analysis', async () => {
      vi.mocked(parserModule.analyzeJobDescription).mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve(mockAnalysis), 100)),
      );

      const { result } = renderHook(() => useJDParser());

      expect(result.current.loading).toBe(false);

      result.current.analyze('job-123');

      await waitFor(() => {
        expect(result.current.loading).toBe(true);
      });
    });
  });

  describe('reset', () => {
    it('should reset analysis and error state', async () => {
      vi.mocked(parserModule.analyzeJobDescription).mockResolvedValue(mockAnalysis);

      const { result } = renderHook(() => useJDParser());

      await result.current.analyze('job-123');

      await waitFor(() => {
        expect(result.current.analysis).toEqual(mockAnalysis);
      });

      vi.clearAllMocks();
      vi.mocked(parserModule.analyzeJobDescription).mockResolvedValue(mockAnalysis);

      result.current.reset();

      await waitFor(() => {
        expect(result.current.analysis).toBeNull();
        expect(result.current.error).toBeNull();
      });
    });
  });
});
