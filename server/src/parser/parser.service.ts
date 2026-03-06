import { Injectable } from '@nestjs/common';
import { BulletsService } from '../bullets/bullets.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  KeywordMatch,
  Taxonomy,
  KeywordAnalysis,
  UserProfile,
  Proficiency,
  MatchedKeyword,
  MissingKeyword,
  Provenance,
  BulletLibrary,
  Suggestion,
  SuggestionCategory,
  ActionType,
  BreakdownGroup,
  BreakdownItem,
} from './types';
import * as taxonomyData from './data/taxonomy.json';

const SOURCE_WEIGHTS = {
  WorkHistory: 1.0,
  Project: 0.8,
  Skill: 0.5,
  Education: 0.3,
  Training: 0.3,
};

const PROFICIENCY_FACTORS = {
  [Proficiency.EXPERT]: 1.0,
  [Proficiency.ADVANCED]: 0.8,
  [Proficiency.INTERMEDIATE]: 0.6,
  [Proficiency.BEGINNER]: 0.4,
};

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

@Injectable()
export class ParserService {
  private taxonomyMap: Map<string, { canonical: string; category: string }> = new Map();
  private keywordRegex: RegExp;

  /**
   * Maps a user profile to a collection of keywords with scores and provenance
   */
  mapProfileToKeywords(profile: UserProfile): Map<string, { maxScore: number; provenance: Provenance[] }> {
    const profileKeywords = new Map<string, { maxScore: number; provenance: Provenance[] }>();

    const updateMaxScore = (canonicalId: string, score: number, provenance: Provenance) => {
      const existing = profileKeywords.get(canonicalId) || { maxScore: 0, provenance: [] };
      if (score > existing.maxScore) {
        existing.maxScore = score;
      }
      // Add unique provenance
      if (!existing.provenance.some(p => p.source === provenance.source && p.detail === provenance.detail)) {
        existing.provenance.push(provenance);
      }
      profileKeywords.set(canonicalId, existing);
    };

    // 1. Work History (1.0)
    for (const job of profile.workHistories) {
      const keywords = this.extractKeywords(job.description || '');
      for (const kw of keywords) {
        updateMaxScore(kw.canonicalId, SOURCE_WEIGHTS.WorkHistory, {
          source: 'WorkHistory',
          detail: `${job.title} at ${job.company}`,
        });
      }
    }

    // 2. Projects (0.8)
    for (const project of profile.projects) {
      const text = `${project.description || ''} ${project.highlights.join(' ')}`;
      const keywords = this.extractKeywords(text);
      for (const kw of keywords) {
        updateMaxScore(kw.canonicalId, SOURCE_WEIGHTS.Project, {
          source: 'Project',
          detail: project.name,
        });
      }
    }

    // 3. Skills (0.5 * proficiency factor)
    for (const skill of profile.skills) {
      // Find canonicalId if the skill name is an alias
      const taxonomyInfo = this.taxonomyMap.get(skill.name.toLowerCase());
      const canonicalId = taxonomyInfo ? taxonomyInfo.canonical : skill.name;
      const factor = PROFICIENCY_FACTORS[skill.proficiency] || 0.6; // Default to intermediate if unknown
      updateMaxScore(canonicalId, SOURCE_WEIGHTS.Skill * factor, {
        source: 'Skill',
        detail: `${skill.name} (${skill.proficiency.toLowerCase()})`,
      });
    }

    // 4. Education (0.3)
    for (const edu of profile.education) {
      const text = `${edu.degree} in ${edu.fieldOfStudy} ${edu.description || ''}`;
      const keywords = this.extractKeywords(text);
      for (const kw of keywords) {
        updateMaxScore(kw.canonicalId, SOURCE_WEIGHTS.Education, {
          source: 'Education',
          detail: `${edu.degree} at ${edu.institution}`,
        });
      }
    }

    // 5. Training (0.3)
    for (const training of profile.training) {
      const text = `${training.courseName} ${training.description || ''}`;
      const keywords = this.extractKeywords(text);
      for (const kw of keywords) {
        updateMaxScore(kw.canonicalId, SOURCE_WEIGHTS.Training, {
          source: 'Training',
          detail: `${training.courseName} by ${training.provider}`,
        });
      }
    }

    return profileKeywords;
  }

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
   * Analyze job description and calculate weighted score against user's profile
   */
  analyzeJobDescription(jobDescription: string, profile: UserProfile, library?: BulletLibrary): KeywordAnalysis {
    if (!jobDescription) {
      return {
        score: 0,
        summary: "Please provide a job description to begin the analysis.",
        matched: [],
        missing: [],
        suggestions: [],
        breakdown: [],
      };
    }

    // 1. Extract and Count JD Keywords (for priority detection)
    const jdKeywords = this.extractKeywords(jobDescription);
    const keywordFrequency = new Map<string, number>();
    const jdCanonicalMap = new Map<string, { canonicalId: string; category: string }>();

    for (const kw of jdKeywords) {
      const count = keywordFrequency.get(kw.canonicalId) || 0;
      keywordFrequency.set(kw.canonicalId, count + 1);
      jdCanonicalMap.set(kw.canonicalId, { 
        canonicalId: kw.canonicalId, 
        category: kw.category 
      });
    }

    const uniqueJdCanonicals = Array.from(jdCanonicalMap.keys());

    // 2. Get User Profile Keywords and Scores
    const profileKeywords = this.mapProfileToKeywords(profile);

    // 3. Match and Score
    const matched: MatchedKeyword[] = [];
    const missing: MissingKeyword[] = [];
    let totalScore = 0;

    for (const canonicalId of uniqueJdCanonicals) {
      const jdInfo = jdCanonicalMap.get(canonicalId)!;
      const profileInfo = profileKeywords.get(canonicalId);
      const isPriority = (keywordFrequency.get(canonicalId) || 0) > 1;

      if (profileInfo) {
        // It's in the profile. But is it only from the raw skills list?
        const isOnlyFromSkillList =
          profileInfo.provenance.every((p) => p.source === 'Skill') &&
          profileInfo.provenance.length > 0;

        if (isOnlyFromSkillList) {
          // This is a candidate for an EXISTING_SKILL suggestion.
          // We treat it as "missing" from the resume's narrative content.
          missing.push({
            canonicalId,
            isPriority,
            category: jdInfo.category,
            gapType: 'direct_missing',
            rationale: `${canonicalId} exists in the skill profile but lacks narrative evidence in resume content.`,
            sourceTerms: [canonicalId],
            scoreFactors: [
              {
                kind: 'direct_missing',
                label: 'Narrative gap',
                weight: 0,
                rationale: 'Current phase keeps direct score credit tied to resume evidence rather than skills-only entries.',
              },
            ],
          });
        } else {
          matched.push({
            canonicalId,
            score: profileInfo.maxScore,
            isPriority,
            provenance: profileInfo.provenance,
            category: jdInfo.category,
            matchType: 'exact',
            rationale: `${canonicalId} matched directly against resume evidence already present in the profile.`,
            sourceTerms: [canonicalId],
            scoreFactors: [
              {
                kind: 'exact',
                label: 'Direct keyword match',
                weight: profileInfo.maxScore,
                rationale: 'Phase 48 foundation preserves exact-match scoring while exposing richer score factor metadata.',
              },
            ],
          });
          totalScore += profileInfo.maxScore;
        }
      } else {
        missing.push({
          canonicalId,
          isPriority,
          category: jdInfo.category,
          gapType: 'direct_missing',
          rationale: `${canonicalId} appears in the job description but no direct evidence was found in the profile.`,
          sourceTerms: [canonicalId],
          scoreFactors: [
            {
              kind: 'direct_missing',
              label: 'Direct gap',
              weight: 0,
              rationale: 'No exact or expanded evidence is wired in yet for this missing term.',
            },
          ],
        });
      }
    }

    // 4. Calculate Final Score (0-100)
    const finalScore = uniqueJdCanonicals.length > 0
      ? Math.round((totalScore / uniqueJdCanonicals.length) * 100)
      : 0;

    // 5. Generate Summary
    const summary = this.generateSummary(finalScore, matched, missing);

    // 6. Generate Suggestions
    const suggestions = this.generateSuggestions(missing, profile, library);
    const breakdown = this.buildBreakdown(matched, missing);

    return {
      score: finalScore,
      summary,
      matched,
      missing,
      suggestions,
      breakdown,
    };
  }

  private buildBreakdown(matched: MatchedKeyword[], missing: MissingKeyword[]): BreakdownGroup[] {
    const matchedItems: BreakdownItem[] = matched.map((keyword) => ({
      canonicalId: keyword.canonicalId,
      category: keyword.category,
      title: keyword.canonicalId,
      matchType: keyword.matchType ?? 'exact',
      scoreContribution: keyword.score,
      rationale:
        keyword.rationale ??
        `Direct evidence found for ${keyword.canonicalId} in the user's profile.`,
      sourceTerms: keyword.sourceTerms ?? [keyword.canonicalId],
      scoreFactors:
        keyword.scoreFactors ??
        [
          {
            kind: keyword.matchType ?? 'exact',
            label: 'Direct keyword match',
            weight: keyword.score,
            rationale: 'Current scoring counts direct canonical matches from user content.',
          },
        ],
      evidence: [
        {
          type: keyword.matchType ?? 'exact',
          sourceTerm: (keyword.sourceTerms ?? [keyword.canonicalId])[0],
          matchedTerm: keyword.canonicalId,
          canonicalId: keyword.canonicalId,
          rationale:
            keyword.rationale ??
            `Matched ${keyword.canonicalId} directly from current resume evidence.`,
          weight: keyword.score,
        },
      ],
    }));

    const missingItems: BreakdownItem[] = missing.map((keyword) => ({
      canonicalId: keyword.canonicalId,
      category: keyword.category,
      title: keyword.canonicalId,
      gapType: keyword.gapType ?? 'direct_missing',
      scoreContribution: 0,
      rationale:
        keyword.rationale ??
        `No direct supporting evidence for ${keyword.canonicalId} was found in the user's profile.`,
      sourceTerms: keyword.sourceTerms ?? [keyword.canonicalId],
      scoreFactors:
        keyword.scoreFactors ??
        [
          {
            kind: keyword.gapType ?? 'direct_missing',
            label: 'Direct gap',
            weight: 0,
            rationale: 'This keyword is currently tracked as a missing direct requirement.',
          },
        ],
      evidence: [],
    }));

    return [
      {
        id: 'matched',
        title: 'Matched Evidence',
        kind: 'matched',
        items: matchedItems,
      },
      {
        id: 'missing',
        title: 'Missing Evidence',
        kind: 'missing',
        items: missingItems,
      },
      {
        id: 'advisory',
        title: 'Advisory Signals',
        kind: 'advisory',
        items: [],
      },
    ];
  }

  private generateSuggestions(
    missing: MissingKeyword[],
    profile: UserProfile,
    library?: BulletLibrary,
  ): Suggestion[] {
    const suggestions: Suggestion[] = [];

    const userCanonicalSkills = new Set<string>();
    for (const skill of profile.skills) {
      const taxonomyInfo = this.taxonomyMap.get(skill.name.toLowerCase());
      const canonicalId = taxonomyInfo ? taxonomyInfo.canonical : skill.name;
      userCanonicalSkills.add(canonicalId.toLowerCase());
    }

    const remainingMissing: MissingKeyword[] = [];

    // 1. Check for skills that exist in the user's profile
    for (const m of missing) {
      if (userCanonicalSkills.has(m.canonicalId.toLowerCase())) {
        suggestions.push({
          id: `suggestion-existing-skill-${m.canonicalId}`,
          keyword: m.canonicalId,
          category: SuggestionCategory.EXISTING_SKILL,
          action: ActionType.UPDATE_SKILLS,
          title: `Add your existing ${m.canonicalId} skill`,
          description: `The job description mentions ${m.canonicalId}, which is already in your skill profile. Add it to your resume to improve your match.`,
          metadata: {
            skillId: m.canonicalId,
          },
        });
      } else {
        remainingMissing.push(m);
      }
    }

    if (!library) return suggestions;

    // Index library bullets by keyword
    const bulletKeywordsMap = new Map<string, string[]>(); // canonicalId -> bulletIds[]
    for (const bullet of library.bullets) {
      const kw = this.extractKeywords(bullet.text);
      for (const m of kw) {
        const existing = bulletKeywordsMap.get(m.canonicalId) || [];
        if (!existing.includes(bullet.id)) {
          existing.push(bullet.id);
          bulletKeywordsMap.set(m.canonicalId, existing);
        }
      }
    }

    for (const m of remainingMissing) {
      // 1. Check if it's in the bullet library
      const bulletIds = bulletKeywordsMap.get(m.canonicalId);
      if (bulletIds && bulletIds.length > 0) {
        suggestions.push({
          id: `suggestion-bullet-${m.canonicalId}`,
          keyword: m.canonicalId,
          category: SuggestionCategory.EXISTING_BULLET,
          action: ActionType.ADD_TO_RESUME,
          title: `Add ${m.canonicalId} from Library`,
          description: `You have ${bulletIds.length} existing bullet(s) in your library that mention ${m.canonicalId}. Adding one of these to your resume would help close this gap.`,
          metadata: {
            bulletId: bulletIds[0],
          },
        });
      }
      // 2. If it's priority but not in library, suggest creating content
      else if (m.isPriority) {
        suggestions.push({
          id: `suggestion-gap-${m.canonicalId}`,
          keyword: m.canonicalId,
          category: SuggestionCategory.CONTENT_GAP,
          action: ActionType.CREATE_CONTENT,
          title: `Create content for ${m.canonicalId}`,
          description: `${m.canonicalId} is mentioned multiple times in the job description but isn't reflected in your profile or bullet library.`,
          metadata: {
            contentHint: `Add a bullet point or project highlight detailing your experience with ${m.canonicalId}.`,
          },
        });
      }
    }

    return suggestions;
  }

  private generateSummary(score: number, matched: MatchedKeyword[], missing: MissingKeyword[]): string {
    const categories = ['TECHNICAL', 'SOFT', 'TOOL'];
    const categoryStats = categories.map(cat => {
      const catMatched = matched.filter(m => m.category === cat).length;
      const catMissing = missing.filter(m => m.category === cat).length;
      const total = catMatched + catMissing;
      return {
        category: cat,
        percentage: total > 0 ? (catMatched / total) * 100 : 100,
        total
      };
    });

    const technical = categoryStats.find(s => s.category === 'TECHNICAL')!;
    const soft = categoryStats.find(s => s.category === 'SOFT')!;
    const tools = categoryStats.find(s => s.category === 'TOOL')!;

    if (score >= 85) return "Exceptional match across all categories; your profile is highly compatible with this role.";
    if (score >= 70) {
      if (technical.percentage < 70) return "Strong overall candidate, though your technical stack could be a closer match.";
      return "Great match! Your experience aligns well with the most important aspects of this position.";
    }

    if (technical.percentage > 80 && tools.percentage < 40) {
      return "Strong technical foundation, but you are missing experience with several key tools.";
    }

    if (technical.percentage < 50 && technical.total > 0) {
      return "Your technical skills don't quite align with this role's requirements yet.";
    }

    if (score < 30) {
      return "Low match. Consider gaining more experience in the core technologies mentioned before applying.";
    }

    return "Some relevant experience found, but substantial gaps exist in key required areas.";
  }
}
