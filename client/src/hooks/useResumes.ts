import { useState, useCallback } from 'react';
import {
  getResumes,
  getResume,
  createResume,
  updateResume,
  deleteResume,
  type Resume,
  type CreateResumeDto,
  type UpdateResumeDto,
} from '../services/resumes';

export function useResumes() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchResumes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getResumes();
      setResumes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch resumes');
    } finally {
      setLoading(false);
    }
  }, []);

  const addResume = useCallback(async (data: CreateResumeDto) => {
    setLoading(true);
    setError(null);
    try {
      const resume = await createResume(data);
      setResumes((prev) => [resume, ...prev]);
      return resume;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create resume');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const removeResume = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await deleteResume(id);
      setResumes((prev) => prev.filter((r) => r.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete resume');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    resumes,
    loading,
    error,
    fetchResumes,
    addResume,
    removeResume,
  };
}

export function useResume(id: string | undefined) {
  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchResume = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getResume(id);
      setResume(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch resume');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const update = useCallback(async (data: UpdateResumeDto) => {
    if (!id) return null;
    setLoading(true);
    setError(null);
    try {
      const updated = await updateResume(id, data);
      setResume(updated);
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update resume');
      return null;
    } finally {
      setLoading(false);
    }
  }, [id]);

  return {
    resume,
    loading,
    error,
    refetch: fetchResume,
    update,
  };
}

export function useSaveResume() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = useCallback(async (id: string | undefined, data: CreateResumeDto | UpdateResumeDto) => {
    setLoading(true);
    setError(null);
    try {
      if (id) {
        return await updateResume(id, data as UpdateResumeDto);
      } else {
        return await createResume(data as CreateResumeDto);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save resume');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    save,
    loading,
    error,
  };
}
