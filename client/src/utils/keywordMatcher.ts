// Client-side keyword matching utility for job-resume alignment
// Mirrors server-side parser.service.ts logic

const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
  'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
  'could', 'should', 'may', 'might', 'must', 'shall', 'can', 'need',
  'it', 'its', 'this', 'that', 'these', 'those', 'i', 'you', 'he',
  'she', 'we', 'they', 'what', 'which', 'who', 'when', 'where', 'why',
  'how', 'all', 'each', 'every', 'both', 'few', 'more', 'most', 'other',
  'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so',
  'than', 'too', 'very', 'just', 'also', 'now', 'here', 'there', 'then',
  'if', 'else', 'about', 'after', 'before', 'between', 'into', 'through',
  'during', 'above', 'below', 'up', 'down', 'out', 'off', 'over', 'under',
  'again', 'further', 'once', 'any', 'your', 'their', 'his', 'her', 'our',
  'my', 'experience', 'work', 'job', 'role', 'position', 'team', 'company',
  'employment', 'years', 'month', 'day', 'including', 'including', 'required',
  'preferred', 'must', 'ability', 'working', 'knowledge', 'skills', 'strong',
  'excellent', 'good', 'proven', 'track', 'record', 'looking', 'seeking',
]);

/**
 * Extract keywords from text by removing stopwords
 * Matches server-side ParserService.extractKeywords()
 */
export function extractKeywords(text: string): string[] {
  if (!text) return [];

  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2);

  const keywords = [...new Set(words.filter((word) => !STOPWORDS.has(word)))];

  return keywords;
}

/**
 * Score a bullet by counting keyword matches with job requirements
 * Returns match count and percentage
 */
export function scoreBulletByKeywords(
  bulletText: string,
  jobKeywords: string[]
): { count: number; percentage: number } {
  if (!bulletText || !jobKeywords || jobKeywords.length === 0) {
    return { count: 0, percentage: 0 };
  }

  const bulletKeywords = extractKeywords(bulletText);
  const matchCount = bulletKeywords.filter((bk) =>
    jobKeywords.some((jk) => bk.includes(jk) || jk.includes(bk))
  ).length;

  const percentage = Math.round((matchCount / jobKeywords.length) * 100);

  return { count: matchCount, percentage: Math.min(percentage, 100) };
}

/**
 * Sort bullets by relevance score (high to low)
 */
export function sortBulletsByRelevance<T extends { text: string }>(
  bullets: T[],
  jobKeywords: string[]
): T[] {
  if (!jobKeywords || jobKeywords.length === 0) {
    return bullets;
  }

  return [...bullets].sort((a, b) => {
    const scoreA = scoreBulletByKeywords(a.text, jobKeywords);
    const scoreB = scoreBulletByKeywords(b.text, jobKeywords);
    return scoreB.count - scoreA.count;
  });
}

/**
 * Get recommended bullets with scores
 */
export interface ScoredBullet<T extends { text: string; id: string }> {
  bullet: T;
  score: number;
  percentage: number;
}

export function getRecommendedBullets<T extends { text: string; id: string }>(
  bullets: T[],
  jobKeywords: string[],
  threshold: number = 1
): ScoredBullet<T>[] {
  if (!jobKeywords || jobKeywords.length === 0) {
    return bullets.map((bullet) => ({ bullet, score: 0, percentage: 0 }));
  }

  return bullets
    .map((bullet) => {
      const { count, percentage } = scoreBulletByKeywords(bullet.text, jobKeywords);
      return { bullet, score: count, percentage };
    })
    .filter((scored) => scored.score >= threshold)
    .sort((a, b) => b.score - a.score);
}
