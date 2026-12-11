// File: client/src/features/resumes/utils/bulletSelection.ts

import type { Bullet } from '@/services/bullets';
import { ClientMatcher } from '@/features/resumes/utils/clientMatcher';

const matcher = new ClientMatcher();

const MAX_BULLETS_TO_PASS = 10;

/**
 * Ranks selected bullets by taxonomy keyword overlap with the job description.
 * Returns bullet texts sorted by relevance (highest overlap first).
 * Used to rank selected bullets without external services.
 *
 * @param bullets         - All available bullets from useGetBulletsQuery()
 * @param jobDescription  - Full job description text for keyword extraction
 * @param workHistoryBulletIds - IDs from draft.selections.workHistoryBulletIds
 * @returns Array of bullet.text values, ranked by relevance, capped at MAX_BULLETS_TO_PASS
 */
export function selectBulletsKeywordMatch(
  bullets: Bullet[],
  jobDescription: string,
  workHistoryBulletIds: string[]
): string[] {
  // Empty selection → empty result (non-blocking, generation proceeds without bullets)
  if (workHistoryBulletIds.length === 0) return [];

  const selectedBullets = bullets.filter(b => workHistoryBulletIds.includes(b.id));
  if (selectedBullets.length === 0) return [];

  // We need to score bullets against jobDescription taxonomy keywords
  // Reuse ClientMatcher.extractKeywords to get taxonomy keywords from jobDescription
  const jdKeywords = matcher.extractKeywords(jobDescription);
  if (jdKeywords.length === 0) {
    // No taxonomy keywords found in job description — return all selected bullet texts
    return selectedBullets.slice(0, MAX_BULLETS_TO_PASS).map(b => b.text);
  }

  // Score each bullet by counting how many jdKeywords appear in its text
  const scored = selectedBullets.map(bullet => {
    const bulletKeywords = matcher.extractKeywords(bullet.text);
    // Count unique canonical IDs that overlap with job description keywords
    const bulletCanonicalIds = new Set(bulletKeywords.map(kw => kw.canonicalId));
    const overlapping = jdKeywords.filter(jdKw => bulletCanonicalIds.has(jdKw.canonicalId));
    return { bullet, score: overlapping.length };
  });

  // Sort descending by score, ties broken by original order
  scored.sort((a, b) => b.score - a.score);

  return scored
    .slice(0, MAX_BULLETS_TO_PASS)
    .map(s => s.bullet.text);
}

