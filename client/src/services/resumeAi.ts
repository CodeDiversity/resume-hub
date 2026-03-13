import { getAuthHeader } from '@/services/auth';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Request payload for bullet rewrite
 */
export interface BulletRewriteRequest {
  bulletId: string;
  originalText: string;
  jobId?: string;
  jobContext?: string;
  draftContext?: string;
  toneHints?: string;
}

/**
 * Successful rewrite response
 */
export interface RewriteSuccess {
  variant: 'rewrite';
  bulletId: string;
  rewrittenText: string;
  improvements: string[];
  confidence: 'high' | 'medium' | 'low';
}

/**
 * Needs more detail response
 */
export interface NeedsMoreDetail {
  variant: 'needs_more_detail';
  bulletId: string;
  message: string;
  missingDetails: string[];
  confidence: 'low';
}

/**
 * Unified rewrite response
 */
export type BulletRewriteResponse = RewriteSuccess | NeedsMoreDetail;

/**
 * Client transport wrapper for AI-powered resume bullet rewriting.
 * Calls the authenticated /resumes/ai/bullet-rewrite endpoint.
 *
 * Supports draft-first flows without requiring persisted resume data.
 * Optionally provides job context for tailored suggestions.
 */
export async function rewriteBullet(
  request: BulletRewriteRequest,
): Promise<BulletRewriteResponse> {
  const response = await fetch(`${API_URL}/resumes/ai/bullet-rewrite`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error('Failed to rewrite bullet');
  }

  return response.json();
}
