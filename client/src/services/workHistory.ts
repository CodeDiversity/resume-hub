const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Bullet interface for work history linked bullets
export interface Bullet {
  id: string;
  text: string;
  strength: number;
}

export interface WorkHistory {
  id: string;
  company: string;
  title: string;
  startDate: string;
  endDate: string | null;
  location?: string;
  description?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  bullets?: Bullet[]; // Optional bullets array from server (Job-Bullet Association)
}

// Type alias for work history with bullets included
export type WorkHistoryWithBullets = WorkHistory & { bullets: Bullet[] };

export interface CreateWorkHistoryDto {
  company: string;
  title: string;
  startDate: string;
  endDate?: string | null;
  location?: string;
  description?: string;
}

export interface UpdateWorkHistoryDto {
  company?: string;
  title?: string;
  startDate?: string;
  endDate?: string | null;
  location?: string;
  description?: string;
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function getWorkHistoryList(): Promise<WorkHistory[]> {
  const response = await fetch(`${API_BASE}/work-history`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch work history' }));
    throw new Error(error.message || 'Failed to fetch work history');
  }

  return response.json();
}

export async function getWorkHistory(id: string): Promise<WorkHistory> {
  const response = await fetch(`${API_BASE}/work-history/${id}`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch work history' }));
    throw new Error(error.message || 'Failed to fetch work history');
  }

  return response.json();
}

export async function createWorkHistory(data: CreateWorkHistoryDto): Promise<WorkHistory> {
  const response = await fetch(`${API_BASE}/work-history`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to create work history' }));
    throw new Error(error.message || 'Failed to create work history');
  }

  return response.json();
}

export async function updateWorkHistory(id: string, data: UpdateWorkHistoryDto): Promise<WorkHistory> {
  const response = await fetch(`${API_BASE}/work-history/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to update work history' }));
    throw new Error(error.message || 'Failed to update work history');
  }

  return response.json();
}

export async function deleteWorkHistory(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/work-history/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to delete work history' }));
    throw new Error(error.message || 'Failed to delete work history');
  }
}

// Parse and import types
export interface ParsedWorkHistoryEntry {
  company: string;
  title: string;
  startDate: string;
  endDate?: string | null;
  location?: string;
  rawText: string;
  confidence: number;
}

export async function parseWorkHistory(text: string): Promise<{ entries: ParsedWorkHistoryEntry[] }> {
  const response = await fetch(`${API_BASE}/work-history/parse`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to parse work history' }));
    throw new Error(error.message || 'Failed to parse work history');
  }

  return response.json();
}

export interface ImportResult {
  imported: WorkHistory[];
  skipped: { entry: CreateWorkHistoryDto; reason: string }[];
}

export async function importWorkHistory(entries: CreateWorkHistoryDto[]): Promise<ImportResult> {
  const response = await fetch(`${API_BASE}/work-history/import`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ entries }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to import work history' }));
    throw new Error(error.message || 'Failed to import work history');
  }

  return response.json();
}

// ============================================
// Bullet-Job Association (JBA) Service Functions
// ============================================

export interface WorkHistorySummary {
  id: string;
  company: string;
  title: string;
}

/**
 * JBA-01: Link a bullet to a work history entry
 */
export async function linkBullet(workHistoryId: string, bulletId: string): Promise<void> {
  const response = await fetch(`${API_BASE}/work-history/${workHistoryId}/bullets/${bulletId}`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to link bullet' }));
    throw new Error(error.message || 'Failed to link bullet to work history');
  }
}

/**
 * JBA-02: Get bullets by work history entry
 */
export async function getBulletsByWorkHistory(workHistoryId: string): Promise<import('./bullets').Bullet[]> {
  const response = await fetch(`${API_BASE}/work-history/${workHistoryId}/bullets`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch bullets' }));
    throw new Error(error.message || 'Failed to get bullets for work history');
  }

  return response.json();
}

/**
 * JBA-03: Unlink a bullet from a work history entry
 */
export async function unlinkBullet(workHistoryId: string, bulletId: string): Promise<void> {
  const response = await fetch(`${API_BASE}/work-history/${workHistoryId}/bullets/${bulletId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to unlink bullet' }));
    throw new Error(error.message || 'Failed to unlink bullet from work history');
  }
}
