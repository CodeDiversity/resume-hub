import type { KeywordMatch } from '@/services/jobs';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export type ConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW';

export interface ExtractedField {
  value: string;
  confidence: ConfidenceLevel;
}

export interface ExtractJobResponse {
  title: ExtractedField;
  company: ExtractedField;
  location: ExtractedField;
  remoteStatus: ExtractedField;
  keywords: KeywordMatch[];
}

export async function extractJobFields(text: string): Promise<ExtractJobResponse> {
  const response = await fetch(`${API_BASE}/parser/extract-job`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to extract job fields' }));
    throw new Error(error.message || 'Failed to extract job fields');
  }

  return response.json();
}
