import { useState, useEffect, useCallback } from 'react';
import {
  getBullets,
  getBullet,
  createBullet,
  updateBullet,
  deleteBullet,
  getTemplates,
  createFromTemplate,
} from '../services/bullets';
import type { Bullet, CreateBulletDto, UpdateBulletDto, BulletTemplate, CreateFromTemplateDto } from '../services/bullets';

export function useBullets(tagFilters?: string[]) {
  const [bullets, setBullets] = useState<Bullet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBullets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getBullets(tagFilters);
      setBullets(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch bullets');
    } finally {
      setLoading(false);
    }
  }, [tagFilters?.join(',')]);

  useEffect(() => {
    fetchBullets();
  }, [fetchBullets]);

  return { bullets, loading, error, refetch: fetchBullets };
}

export function useBullet(id: string) {
  const [bullet, setBullet] = useState<Bullet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBullet = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getBullet(id);
      setBullet(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch bullet');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchBullet();
  }, [fetchBullet]);

  return { bullet, loading, error, refetch: fetchBullet };
}

export function useCreateBullet() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async (data: CreateBulletDto): Promise<Bullet | null> => {
    try {
      setLoading(true);
      setError(null);
      const bullet = await createBullet(data);
      return bullet;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create bullet';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { create, loading, error };
}

export function useUpdateBullet() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = async (id: string, data: UpdateBulletDto): Promise<Bullet | null> => {
    try {
      setLoading(true);
      setError(null);
      const bullet = await updateBullet(id, data);
      return bullet;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update bullet';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { update, loading, error };
}

export function useDeleteBullet() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remove = async (id: string): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);
      await deleteBullet(id);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete bullet';
      setError(message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { remove, loading, error };
}

export function useBulletTemplates() {
  const [templates, setTemplates] = useState<BulletTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTemplates = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getTemplates();
      setTemplates(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch templates');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  return { templates, loading, error, refetch: fetchTemplates };
}

export function useCreateFromTemplate() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async (data: CreateFromTemplateDto): Promise<Bullet | null> => {
    try {
      setLoading(true);
      setError(null);
      const bullet = await createFromTemplate(data);
      return bullet;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create bullet from template';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { create, loading, error };
}
