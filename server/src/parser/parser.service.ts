import { Injectable } from '@nestjs/common';
import { BulletsService } from '../bullets/bullets.service';
import { JobsService } from '../jobs/jobs.service';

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

const ACTION_VERBS = new Set([
  'managed', 'led', 'built', 'designed', 'developed', 'created', 'implemented',
  'organized', 'coordinated', 'directed', 'supervised', 'mentored', 'trained',
  'analyzed', 'evaluated', 'assessed', 'reviewed', 'optimized', 'improved',
  'increased', 'decreased', 'reduced', 'saved', 'generated', 'achieved',
  'delivered', 'completed', 'executed', 'performed', 'conducted', 'prepared',
  'wrote', 'authored', 'published', 'presented', 'communicated', 'collaborated',
  'partnered', 'worked', 'supported', 'assisted', 'served', 'maintained',
  'administered', 'configured', 'installed', 'deployed', 'monitored', 'troubleshot',
  'resolved', 'debugged', 'tested', 'validated', 'verified', 'ensured', 'guaranteed',
  'launched', 'released', 'shipped', 'rolled', 'scaled', 'automated', 'integrated',
  'refactored', 'rearchitected', 'modernized', 'transformed', 'innovated',
  'spearheaded', 'championed', 'drove', 'influenced', 'negotiated', 'secured',
]);

export interface KeywordAnalysis {
  keywords: string[];
  responsibilities: string[];
  coverageScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  bulletSuggestions: string[];
}

@Injectable()
export class ParserService {
  constructor(
    private bulletsService: BulletsService,
    private jobsService: JobsService,
  ) { }

  /**
   * Tokenize text and extract keywords by removing stopwords
   */
  extractKeywords(text: string): string[] {
    if (!text) return [];

    // Normalize and tokenize
    const words = text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 2);

    // Remove stopwords and get unique keywords
    const keywords = [...new Set(words.filter((word) => !STOPWORDS.has(word)))];

    return keywords;
  }

  /**
   * Extract responsibilities from job description
   * Looks for bullet points or lines with action verbs
   */
  extractResponsibilities(text: string): string[] {
    if (!text) return [];

    const lines = text.split(/[\n•\-\*]+/).map((line) => line.trim()).filter(Boolean);
    const responsibilities: string[] = [];

    for (const line of lines) {
      const lowerLine = line.toLowerCase();
      // Check if line contains action verb
      const hasActionVerb = ACTION_VERBS.has(lowerLine.split(/\s+/)[0]);
      // Also include lines that look like responsibilities (reasonable length, not a header)
      if (hasActionVerb || (line.length > 20 && line.length < 200 && !line.endsWith(':'))) {
        responsibilities.push(line);
      }
    }

    return responsibilities;
  }

  /**
   * Extract keywords from user's bullet library
   */
  async extractBulletKeywords(userId: string): Promise<string[]> {
    const result = await this.bulletsService.findAll(userId, undefined, 1, 1000);
    const allKeywords: string[] = [];

    for (const bullet of result.data) {
      const keywords = this.extractKeywords(bullet.text);
      allKeywords.push(...keywords);
    }

    return [...new Set(allKeywords)];
  }

  /**
   * Analyze job description and calculate coverage against user's bullets
   */
  async analyzeJobDescription(jobId: string, userId: string): Promise<KeywordAnalysis> {
    // Get the job
    const job = await this.jobsService.findOne(jobId, userId);

    if (!job) {
      throw new Error('Job not found');
    }

    const jobDescription = job.jobDescription || '';

    // Extract keywords from JD
    const jdKeywords = this.extractKeywords(jobDescription);

    // Extract responsibilities
    const responsibilities = this.extractResponsibilities(jobDescription);

    // Get user's bullet keywords
    const bulletKeywords = await this.extractBulletKeywords(userId);

    // Find matched and missing keywords
    const matchedKeywords = jdKeywords.filter((kw) => bulletKeywords.includes(kw));
    const missingKeywords = jdKeywords.filter((kw) => !bulletKeywords.includes(kw));

    // Calculate coverage score
    const coverageScore = jdKeywords.length > 0
      ? Math.round((matchedKeywords.length / jdKeywords.length) * 100)
      : 0;

    // Generate bullet suggestions based on missing keywords
    const bulletSuggestions = missingKeywords.slice(0, 5).map(
      (keyword) => `Demonstrated experience with ${keyword}`,
    );

    return {
      keywords: jdKeywords,
      responsibilities,
      coverageScore,
      matchedKeywords,
      missingKeywords,
      bulletSuggestions,
    };
  }
}
