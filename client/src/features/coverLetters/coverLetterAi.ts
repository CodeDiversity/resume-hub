import { getAuthHeader } from '@/services/auth';
import type { CoverLetterContent } from '@/features/coverLetters/types/coverLetter';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface ExtractKeywordsResponse {
  keywords: string[];
  suggestions: string[];
}

export interface GenerateDraftResponse {
  content: CoverLetterContent;
  confidence: 'high' | 'medium' | 'low';
}

/**
 * Extract keywords from job description using AI
 * POST /coverLetters/ai/keywords
 */
export async function extractKeywords(jobDescription: string): Promise<ExtractKeywordsResponse> {
  const response = await fetch(`${API_URL}/coverLetters/ai/keywords`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    },
    body: JSON.stringify({ jobDescription }),
  });

  if (!response.ok) {
    throw new Error('Failed to extract keywords');
  }

  return response.json();
}

/**
 * Generate a cover letter draft from template + job context
 * POST /coverLetters/ai/draft
 */
export async function generateDraft(params: {
  templateBlocks: CoverLetterContent;
  jobDescription: string;
  jobTitle: string;
  company: string;
  resumeBullets?: string[];
}): Promise<GenerateDraftResponse> {
  const response = await fetch(`${API_URL}/coverLetters/ai/draft`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    throw new Error('Failed to generate draft');
  }

  return response.json();
}
