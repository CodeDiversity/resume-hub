import { useState, useCallback } from 'react';
import { analyzeJobDescription, type KeywordAnalysis } from '../services/parser';

export function useJDParser() {
  const [analysis, setAnalysis] = useState<KeywordAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyze = useCallback(async (jobId: string): Promise<KeywordAnalysis | null> => {
    try {
      setLoading(true);
      setError(null);
      const result = await analyzeJobDescription(jobId);
      setAnalysis(result);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to analyze job description';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setAnalysis(null);
    setError(null);
  }, []);

  return { analysis, loading, error, analyze, reset };
}
