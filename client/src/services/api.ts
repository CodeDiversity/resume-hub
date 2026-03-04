import type { LeadData } from '@/services/types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export async function submitLead(data: LeadData): Promise<{ success: boolean }> {
  const response = await fetch(`${API_BASE}/leads`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to submit' }));
    throw new Error(error.message || 'Failed to submit lead');
  }

  return { success: true };
}
