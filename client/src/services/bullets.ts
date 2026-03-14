const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface BulletTag {
  id: string;
  name: string;
}

export interface WorkHistorySummary {
  id: string;
  company: string;
  title: string;
}

export interface Bullet {
  id: string;
  text: string;
  strength: number;
  userId: string;
  tags: BulletTag[];
  workHistories?: WorkHistorySummary[];
  isAiOptimized?: boolean;
  originalText?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BulletTemplate {
  id: string;
  name: string;
  category: string;
  actionPrompt: string;
  resultPrompt: string;
  metricsPrompt: string;
  createdAt: string;
}

export interface CreateBulletDto {
  text: string;
  strength?: number;
  tags?: string[];
}

export interface UpdateBulletDto {
  text?: string;
  strength?: number;
  tags?: string[];
  isAiOptimized?: boolean;
  lastUpdatedAt?: string;
}

export interface CreateFromTemplateDto {
  templateId: string;
  action: string;
  result: string;
  metrics?: string;
  tags?: string[];
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function getBullets(tagFilters?: string[]): Promise<Bullet[]> {
  const params = tagFilters?.length ? `?tags=${tagFilters.join(',')}` : '';
  const response = await fetch(`${API_BASE}/bullets${params}`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch bullets' }));
    throw new Error(error.message || 'Failed to fetch bullets');
  }

  return response.json();
}

export async function getBullet(id: string): Promise<Bullet> {
  const response = await fetch(`${API_BASE}/bullets/${id}`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch bullet' }));
    throw new Error(error.message || 'Failed to fetch bullet');
  }

  return response.json();
}

export async function createBullet(data: CreateBulletDto): Promise<Bullet> {
  const response = await fetch(`${API_BASE}/bullets`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to create bullet' }));
    throw new Error(error.message || 'Failed to create bullet');
  }

  return response.json();
}

export async function updateBullet(id: string, data: UpdateBulletDto): Promise<Bullet> {
  const response = await fetch(`${API_BASE}/bullets/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to update bullet' }));
    throw new Error(error.message || 'Failed to update bullet');
  }

  return response.json();
}

export async function deleteBullet(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/bullets/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to delete bullet' }));
    throw new Error(error.message || 'Failed to delete bullet');
  }
}

export async function getTemplates(): Promise<BulletTemplate[]> {
  const response = await fetch(`${API_BASE}/bullets/templates`, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch templates' }));
    throw new Error(error.message || 'Failed to fetch templates');
  }

  return response.json();
}

export async function createFromTemplate(data: CreateFromTemplateDto): Promise<Bullet> {
  const response = await fetch(`${API_BASE}/bullets/from-template`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to create bullet from template' }));
    throw new Error(error.message || 'Failed to create bullet from template');
  }

  return response.json();
}
