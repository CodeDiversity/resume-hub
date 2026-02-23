const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface KeywordAnalysis {
  keywords: string[];
  responsibilities: string[];
  coverageScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  bulletSuggestions: string[];
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function analyzeJobDescription(jobId: string): Promise<KeywordAnalysis> {
  const response = await fetch(`${API_BASE}/parser/analyze`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ jobId }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to analyze job description' }));
    throw new Error(error.message || 'Failed to analyze job description');
  }

  return response.json();
}
