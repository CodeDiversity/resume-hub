// File: client/src/features/resumes/utils/bulletSelection.ts

import type { Bullet } from '@/services/bullets';
import type { Job } from '@/services/jobs';
import { ClientMatcher } from '@/features/resumes/utils/clientMatcher';

const matcher = new ClientMatcher();

const MAX_BULLETS_TO_PASS = 10;

/**
 * Ranks selected bullets by taxonomy keyword overlap with the job description.
 * Returns bullet texts sorted by relevance (highest overlap first).
 * Used when AI feature flag is OFF.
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

/**
 * Ranks selected bullets by LLM-assisted job relevance.
 * Asks the LLM to rank the top bullets most relevant to the job description.
 * Used when AI feature flag is ON.
 *
 * @param bullets         - All available bullets from useGetBulletsQuery()
 * @param job             - Selected job object (title, company, jobDescription)
 * @param workHistoryBulletIds - IDs from draft.selections.workHistoryBulletIds
 * @returns Array of bullet.text values, ranked by LLM-assessed relevance, capped at MAX_BULLETS_TO_PASS
 *
 * TODO(human): Confirm LLM ranking prompt criteria — should ranking consider keyword overlap,
 *   strength score, recency, or a combination? Current implementation uses a simple
 *   "relevance to job description" prompt and returns top 10.
 */
export async function selectBulletsLLMAssisted(
  bullets: Bullet[],
  job: Job,
  workHistoryBulletIds: string[]
): Promise<string[]> {
  // Empty selection → empty result (non-blocking)
  if (workHistoryBulletIds.length === 0) return [];

  const selectedBullets = bullets.filter(b => workHistoryBulletIds.includes(b.id));
  if (selectedBullets.length === 0) return [];

  // Build bullet list string for the LLM prompt
  const bulletList = selectedBullets
    .map((b, i) => `${i + 1}. ${b.text}`)
    .join('\n');

  const _prompt = `Given this job description:
---
Title: ${job.title ?? ''}
Company: ${job.company ?? ''}
Description: ${job.jobDescription ?? ''}
---

Rank the following resume bullets by relevance to the job description above.
Return only the bullet numbers (e.g. "1, 3, 5"), in order of most relevant first.
Bullets:
${bulletList}
`;

  // TODO(human): Wire to actual LLM endpoint here. For Phase 132, fall back to
  // keyword match as a placeholder. The LLM wiring will be implemented in a follow-up.
  // For now, return keyword-matched result as a functional placeholder.
  const keywordResult = selectBulletsKeywordMatch(bullets, job.jobDescription ?? '', workHistoryBulletIds);
  return keywordResult;
}
