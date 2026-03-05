const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface Profile {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  city: string | null;
  state: string | null;
  linkedInUrl: string | null;
  portfolioUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileDto {
  fullName?: string | null;
  phone?: string | null;
  city?: string | null;
  state?: string | null;
  linkedInUrl?: string | null;
  portfolioUrl?: string | null;
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function getProfile(): Promise<Profile> {
  const response = await fetch(`${API_BASE}/users/me`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch profile' }));
    throw new Error(error.message || 'Failed to fetch profile');
  }

  return response.json();
}

export async function updateProfile(data: UpdateProfileDto): Promise<Profile> {
  const response = await fetch(`${API_BASE}/users/me`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to update profile' }));
    throw new Error(error.message || 'Failed to update profile');
  }

  return response.json();
}
