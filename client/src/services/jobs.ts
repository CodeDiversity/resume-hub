const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export type RemoteStatus = 'REMOTE' | 'HYBRID' | 'ONSITE';

export interface KeywordMatch {
  text: string;
  category: string;
  startIndex: number;
  length: number;
  canonicalId: string;
}

export interface Job {
  id: string;
  company: string;
  title: string;
  location?: string;
  remoteStatus?: RemoteStatus;
  jobDescription?: string;
  jobUrl?: string;
  dateFound?: string;
  keywords?: KeywordMatch[];
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateJobDto {
  company: string;
  title: string;
  location?: string;
  remoteStatus?: RemoteStatus;
  jobDescription?: string;
  jobUrl?: string;
  dateFound?: string;
  keywords?: KeywordMatch[];
}

export interface UpdateJobDto {
  company?: string;
  title?: string;
  location?: string;
  remoteStatus?: RemoteStatus;
  jobDescription?: string;
  jobUrl?: string;
  dateFound?: string;
  keywords?: KeywordMatch[];
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function getJobs(): Promise<Job[]> {
  const response = await fetch(`${API_BASE}/jobs`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch jobs' }));
    throw new Error(error.message || 'Failed to fetch jobs');
  }

  return response.json();
}

export async function getJob(id: string): Promise<Job> {
  const response = await fetch(`${API_BASE}/jobs/${id}`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch job' }));
    throw new Error(error.message || 'Failed to fetch job');
  }

  return response.json();
}

export async function createJob(data: CreateJobDto): Promise<Job> {
  const response = await fetch(`${API_BASE}/jobs`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to create job' }));
    throw new Error(error.message || 'Failed to create job');
  }

  return response.json();
}

export async function updateJob(id: string, data: UpdateJobDto): Promise<Job> {
  const response = await fetch(`${API_BASE}/jobs/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to update job' }));
    throw new Error(error.message || 'Failed to update job');
  }

  return response.json();
}

export async function deleteJob(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/jobs/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to delete job' }));
    throw new Error(error.message || 'Failed to delete job');
  }
}
