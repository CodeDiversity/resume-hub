import { Injectable } from '@nestjs/common';
import { BulletsService } from '../bullets/bullets.service';
import { PrismaService } from '../prisma/prisma.service';
import { KeywordMatch, Taxonomy } from './types';
import * as taxonomyData from './data/taxonomy.json';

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
  keywords: KeywordMatch[];
  responsibilities: string[];
  coverageScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  bulletSuggestions: string[];
}

@Injectable()
export class ParserService {
  private taxonomyMap: Map<string, { canonical: string; category: string }> = new Map();
  private keywordRegex: RegExp;

  constructor(
    private bulletsService: BulletsService,
    private prisma: PrismaService,
  ) {
    this.initializeTaxonomy();
  }

  private initializeTaxonomy() {
    const categories = ['TECHNICAL', 'SOFT', 'TOOL'] as const;
    const allTerms: string[] = [];

    for (const category of categories) {
      const items = (taxonomyData as unknown as Taxonomy)[category];
      for (const item of items) {
        // Add canonical
        this.taxonomyMap.set(item.canonical.toLowerCase(), {
          canonical: item.canonical,
          category,
        });
        allTerms.push(item.canonical);

        // Add aliases
        for (const alias of item.aliases) {
          this.taxonomyMap.set(alias.toLowerCase(), {
            canonical: item.canonical,
            category,
          });
          allTerms.push(alias);
        }
      }
    }

    // Sort by length descending for longest-match-first
    allTerms.sort((a, b) => b.length - a.length);

    // Escape special characters for regex
    const escapedTerms = allTerms.map(term =>
      term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    );

    // Create a regex that matches any of these terms
    // We use word boundaries where possible, but carefully for terms like "C++" or ".NET"
    // For terms starting/ending with non-word chars, we don't use \b
    const regexParts = escapedTerms.map(term => {
      const startBoundary = /^[a-zA-Z0-9]/.test(term) ? '\\b' : '';
      const endBoundary = /[a-zA-Z0-9]$/.test(term) ? '\\b' : '';
      return `${startBoundary}${term}${endBoundary}`;
    });

    this.keywordRegex = new RegExp(`(${regexParts.join('|')})`, 'gi');
  }

  /**
   * Extract keywords from text using taxonomy and longest-match-first strategy
   */
  extractKeywords(text: string): KeywordMatch[] {
    if (!text) return [];

    const matches: KeywordMatch[] = [];
    let match;

    // Reset regex index
    this.keywordRegex.lastIndex = 0;

    while ((match = this.keywordRegex.exec(text)) !== null) {
      const matchedText = match[0];
      const startIndex = match.index;
      const taxonomyInfo = this.taxonomyMap.get(matchedText.toLowerCase());

      if (taxonomyInfo) {
        matches.push({
          text: matchedText,
          category: taxonomyInfo.category,
          startIndex,
          length: matchedText.length,
          canonicalId: taxonomyInfo.canonical,
        });
      }
    }

    // Filter out overlapping matches (though regex with | usually handles this, 
    // we want to be sure and ensure longest-match-first if there was any ambiguity)
    // Actually, exec with | and global flag will skip ahead, so it naturally handles non-overlapping.
    // Since we sorted by length and joined with |, it should favor longest matches.

    return matches;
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
   * Returns unique canonical IDs
   */
  async extractBulletKeywords(userId: string): Promise<string[]> {
    const bullets = await this.bulletsService.findAll(userId);
    const allCanonicalIds: Set<string> = new Set();

    for (const bullet of bullets) {
      const matches = this.extractKeywords(bullet.text);
      for (const match of matches) {
        allCanonicalIds.add(match.canonicalId);
      }
    }

    return Array.from(allCanonicalIds);
  }

  /**
   * Analyze job description and calculate coverage against user's bullets
   */
  async analyzeJobDescription(jobId: string, userId: string): Promise<KeywordAnalysis> {
    // Get the job
    const job = await this.prisma.job.findFirst({
      where: {
        id: jobId,
        userId,
      },
    });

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

    // Find matched and missing keywords (using canonical IDs for matching)
    const uniqueJdCanonicals = [...new Set(jdKeywords.map(k => k.canonicalId))];
    
    const matchedKeywords = uniqueJdCanonicals.filter((kw) => bulletKeywords.includes(kw));
    const missingKeywords = uniqueJdCanonicals.filter((kw) => !bulletKeywords.includes(kw));

    // Calculate coverage score
    const coverageScore = uniqueJdCanonicals.length > 0
      ? Math.round((matchedKeywords.length / uniqueJdCanonicals.length) * 100)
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
