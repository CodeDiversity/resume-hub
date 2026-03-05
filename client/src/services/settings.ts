const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface UpdateEmailDto {
  newEmail: string;
  currentPassword: string;
}

export interface UpdatePasswordDto {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirmation: string;
}

export interface User {
  id: string;
  email: string;
}

export interface PasswordUpdateResponse {
  success: boolean;
  message: string;
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function updateEmail(data: UpdateEmailDto): Promise<User> {
  const response = await fetch(`${API_BASE}/users/me/email`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to update email' }));
    throw new Error(error.message || 'Failed to update email');
  }

  return response.json();
}

export async function updatePassword(data: UpdatePasswordDto): Promise<PasswordUpdateResponse> {
  const response = await fetch(`${API_BASE}/users/me/password`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to update password' }));
    throw new Error(error.message || 'Failed to update password');
  }

  return response.json();
}

export async function downloadData(): Promise<void> {
  const response = await fetch(`${API_BASE}/users/me/export`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to download data' }));
    throw new Error(error.message || 'Failed to download data');
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  a.href = url;
  a.download = `resume-hub-data-${timestamp}.json`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

export async function deleteAccount(password: string): Promise<void> {
  const response = await fetch(`${API_BASE}/users/me`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
    body: JSON.stringify({ password }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to delete account' }));
    throw new Error(error.message || 'Failed to delete account');
  }
}
