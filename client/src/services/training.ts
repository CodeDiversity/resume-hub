const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface Training {
  id: string;
  courseName: string;
  provider: string;
  startDate: string;
  endDate: string | null;
  credential?: string;
  description?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTrainingDto {
  courseName: string;
  provider: string;
  startDate: string;
  endDate?: string | null;
  credential?: string;
  description?: string;
}

export interface UpdateTrainingDto {
  courseName?: string;
  provider?: string;
  startDate?: string;
  endDate?: string | null;
  credential?: string;
  description?: string;
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function getTraining(): Promise<Training[]> {
  const response = await fetch(`${API_BASE}/training`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch training' }));
    throw new Error(error.message || 'Failed to fetch training');
  }

  return response.json();
}

export async function getTrainingById(id: string): Promise<Training> {
  const response = await fetch(`${API_BASE}/training/${id}`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch training' }));
    throw new Error(error.message || 'Failed to fetch training');
  }

  return response.json();
}

export async function createTraining(data: CreateTrainingDto): Promise<Training> {
  const response = await fetch(`${API_BASE}/training`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to create training' }));
    throw new Error(error.message || 'Failed to create training');
  }

  return response.json();
}

export async function updateTraining(id: string, data: UpdateTrainingDto): Promise<Training> {
  const response = await fetch(`${API_BASE}/training/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to update training' }));
    throw new Error(error.message || 'Failed to update training');
  }

  return response.json();
}

export async function deleteTraining(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/training/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to delete training' }));
    throw new Error(error.message || 'Failed to delete training');
  }
}
