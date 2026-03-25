import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/**
 * KeywordMatch represents the structure stored in Job.keywords (Json)
 */
interface KeywordMatch {
  keyword: string;
  canonicalId: string;
  score: number;
}

@Injectable()
export class SmartDefaultsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Normalize Job.keywords (KeywordMatch[] | JsonValue | null) to string[]
   * - Handles null, undefined, non-array values
   * - Filters to objects with a valid string keyword field
   * - Minimum 2 character length to reduce false positives
   */
  private normalizeJobKeywords(keywords: unknown): string[] {
    if (!Array.isArray(keywords)) return [];
    return keywords
      .filter(
        (k): k is { keyword: string } =>
          k !== null && typeof k === 'object' && 'keyword' in k,
      )
      .map(k => String(k.keyword).toLowerCase().trim())
      .filter(keyword => keyword.length >= 2);
  }

  /**
   * Tokenize text into lowercase word tokens
   * Handles unicode and punctuation
   */
  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .split(/[\s\p{P}]+/u)
      .filter(token => token.length > 0);
  }

  /**
   * Save the user's last-used skill/project/bullet selections (DEF-01)
   * Uses upsert to create on first call and update on subsequent calls
   */
  async saveLastUsedSelections(
    userId: string,
    selections: { skillIds: string[]; projectIds: string[]; bulletIds: string[] },
  ) {
    return this.prisma.userResumeDefaults.upsert({
      where: { userId },
      create: { userId, ...selections },
      update: { ...selections },
    });
  }

  /**
   * Get the user's last-used selections (DEF-01)
   * Returns null if no selections have been saved yet
   */
  async getLastUsedSelections(userId: string) {
    return this.prisma.userResumeDefaults.findUnique({
      where: { userId },
    });
  }

  /**
   * Match skills against job keywords using tokenized substring match (DEF-02)
   * Returns highlighted skill IDs that match any keyword token
   * - Case-insensitive matching
   * - Minimum 2-char keyword tokens to avoid false positives
   * - Does not mutate input array
   */
  matchSkillsByKeywords(
    skills: Array<{ id: string; name: string }>,
    jobKeywords: KeywordMatch[] | unknown,
  ): { highlighted: string[] } {
    const keywordStrings = this.normalizeJobKeywords(jobKeywords);
    if (keywordStrings.length === 0) return { highlighted: [] };

    const keywordTokens = keywordStrings.flatMap(k => this.tokenize(k));
    const highlighted = skills
      .filter(skill =>
        this.tokenize(skill.name).some(contentToken =>
          keywordTokens.some(keywordToken =>
            contentToken.includes(keywordToken),
          ),
        ),
      )
      .map(skill => skill.id);

    return { highlighted };
  }

  /**
   * Match bullets against job keywords using tokenized substring match (DEF-03)
   * Returns highlighted bullet IDs that match any keyword token
   * - Case-insensitive matching
   * - Minimum 2-char keyword tokens to avoid false positives
   * - Does not mutate input array
   */
  matchBulletsByKeywords(
    bullets: Array<{ id: string; text: string }>,
    jobKeywords: KeywordMatch[] | unknown,
  ): { highlighted: string[] } {
    const keywordStrings = this.normalizeJobKeywords(jobKeywords);
    if (keywordStrings.length === 0) return { highlighted: [] };

    const keywordTokens = keywordStrings.flatMap(k => this.tokenize(k));
    const highlighted = bullets
      .filter(bullet =>
        this.tokenize(bullet.text).some(contentToken =>
          keywordTokens.some(keywordToken =>
            contentToken.includes(keywordToken),
          ),
        ),
      )
      .map(bullet => bullet.id);

    return { highlighted };
  }

  /**
   * Get all bullet IDs from all work histories for a user (DEF-04)
   * This is the "no job selected" default - include all bullets
   */
  async getDefaultBulletIds(userId: string): Promise<string[]> {
    const workHistories = await this.prisma.workHistory.findMany({
      where: { userId },
      include: { bullets: { select: { id: true } } },
    });
    return workHistories.flatMap(wh => wh.bullets.map(b => b.id));
  }

  /**
   * Get all project IDs for a user (DEF-05)
   * This is the "no job selected" default - include all projects
   */
  async getDefaultProjectIds(userId: string): Promise<string[]> {
    const projects = await this.prisma.project.findMany({
      where: { userId },
      select: { id: true },
    });
    return projects.map(p => p.id);
  }
}
