import { getAuthHeader } from '@/services/auth';
import type { Resume, CreateResumeDto, UpdateResumeDto, ResumeSection } from '@shared/resumes.schema';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export type { Resume, CreateResumeDto, UpdateResumeDto, ResumeSection };

export async function getResumes(): Promise<Resume[]> {
  const response = await fetch(`${API_URL}/resumes`, {
    headers: {
      ...getAuthHeader(),
    },
  });
  if (!response.ok) {
    throw new Error('Failed to fetch resumes');
  }
  return response.json();
}

export async function getResume(id: string): Promise<Resume> {
  const response = await fetch(`${API_URL}/resumes/${id}`, {
    headers: {
      ...getAuthHeader(),
    },
  });
  if (!response.ok) {
    throw new Error('Failed to fetch resume');
  }
  return response.json();
}

export async function createResume(data: CreateResumeDto): Promise<Resume> {
  const response = await fetch(`${API_URL}/resumes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error('Failed to create resume');
  }
  return response.json();
}

export async function updateResume(id: string, data: UpdateResumeDto): Promise<Resume> {
  const response = await fetch(`${API_URL}/resumes/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error('Failed to update resume');
  }
  return response.json();
}

export async function deleteResume(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/resumes/${id}`, {
    method: 'DELETE',
    headers: {
      ...getAuthHeader(),
    },
  });
  if (!response.ok) {
    throw new Error('Failed to delete resume');
  }
}
