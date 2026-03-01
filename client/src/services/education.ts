const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string | null;
  gpa?: number;
  honors?: string;
  description?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEducationDto {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate?: string | null;
  gpa?: number;
  honors?: string;
  description?: string;
}

export interface UpdateEducationDto {
  institution?: string;
  degree?: string;
  fieldOfStudy?: string;
  startDate?: string;
  endDate?: string | null;
  gpa?: number;
  honors?: string;
  description?: string;
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function getEducation(): Promise<Education[]> {
  const response = await fetch(`${API_BASE}/education`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch education' }));
    throw new Error(error.message || 'Failed to fetch education');
  }

  return response.json();
}

export async function getEducationById(id: string): Promise<Education> {
  const response = await fetch(`${API_BASE}/education/${id}`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch education' }));
    throw new Error(error.message || 'Failed to fetch education');
  }

  return response.json();
}

export async function createEducation(data: CreateEducationDto): Promise<Education> {
  const response = await fetch(`${API_BASE}/education`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to create education' }));
    throw new Error(error.message || 'Failed to create education');
  }

  return response.json();
}

export async function updateEducation(id: string, data: UpdateEducationDto): Promise<Education> {
  const response = await fetch(`${API_BASE}/education/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to update education' }));
    throw new Error(error.message || 'Failed to update education');
  }

  return response.json();
}

export async function deleteEducation(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/education/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to delete education' }));
    throw new Error(error.message || 'Failed to delete education');
  }
}
