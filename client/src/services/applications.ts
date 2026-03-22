import { getAuthHeader } from '@/services/auth';

const API_URL = 'http://localhost:3001';

export interface Application {
  id: string;
  jobId: string;
  job: {
    id: string;
    company: string;
    title: string;
  };
  resumeId?: string;
  coverLetterId?: string;
  stage: 'APPLIED' | 'INTERVIEW' | 'OFFER' | 'REJECTED' | 'GHOSTED';
  respondedAt?: string;
  notes?: string;
  hiringManager?: string;  // NEW: cover letter personalization (per D-08)
  appliedDate: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateApplicationDto {
  jobId: string;
  resumeId?: string;
  coverLetterId?: string;
  stage: 'APPLIED' | 'INTERVIEW' | 'OFFER' | 'REJECTED' | 'GHOSTED';
  notes?: string;
  hiringManager?: string;  // NEW: cover letter personalization (per D-08)
  appliedDate: string;
}

export interface UpdateApplicationDto {
  jobId?: string;
  resumeId?: string;
  coverLetterId?: string;
  stage?: 'APPLIED' | 'INTERVIEW' | 'OFFER' | 'REJECTED' | 'GHOSTED';
  notes?: string;
  hiringManager?: string;  // NEW: cover letter personalization (per D-08)
  appliedDate?: string;
}

export const getApplications = async (stage?: string): Promise<Application[]> => {
  const headers = await getAuthHeader();
  const url = stage ? `${API_URL}/applications?stage=${stage}` : `${API_URL}/applications`;
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch applications');
  }

  return response.json();
};

export const getApplication = async (id: string): Promise<Application> => {
  const headers = await getAuthHeader();
  const response = await fetch(`${API_URL}/applications/${id}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch application');
  }

  return response.json();
};

export const createApplication = async (data: CreateApplicationDto): Promise<Application> => {
  const headers = await getAuthHeader();
  const response = await fetch(`${API_URL}/applications`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create application');
  }

  return response.json();
};

export const updateApplication = async (id: string, data: UpdateApplicationDto): Promise<Application> => {
  const headers = await getAuthHeader();
  const response = await fetch(`${API_URL}/applications/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update application');
  }

  return response.json();
};

export const deleteApplication = async (id: string): Promise<void> => {
  const headers = await getAuthHeader();
  const response = await fetch(`${API_URL}/applications/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to delete application');
  }
};
