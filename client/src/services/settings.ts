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
