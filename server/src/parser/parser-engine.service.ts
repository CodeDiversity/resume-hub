import { Injectable } from '@nestjs/common';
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
  MatchType,
  GapType,
  ScoreFactor,
  EvidenceDetail,
} from './types';

export interface PriorityScoreResult {
  priorityScore: number;
  priorityFactors: {
    gapSeverity: number;
    scoreImpact: number;
    actionability: number;
    frequency: number;
  };
}
import * as taxonomyData from './data/taxonomy.json';
import {
  findPhraseEntry,
  findSynonymEntry,
  getImpliedSkillsForTerm,
  getParserNlpResources,
  parserNlp,
  PhraseLexiconEntry,
} from './nlp-resources';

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

const MATCH_TYPE_PRIORITY: Record<MatchType, number> = {
  exact: 5,
  expanded: 4,
  phrase_exact: 3,
  phrase_partial: 2,
  implied: 1,
};

const MATCH_TYPE_WEIGHTS: Record<MatchType, number> = {
  exact: 1,
  expanded: 0.85,
  phrase_exact: 0.75,
  phrase_partial: 0.5,
  implied: 0,
};

type SourceName = keyof typeof SOURCE_WEIGHTS;

interface NormalizedText {
  lower: string;
  tokens: string[];
  terms: string[];
  tokenSet: Set<string>;
  termSet: Set<string>;
}

interface JobConceptCandidate {
  canonicalId: string;
  category: string;
  matchType: MatchType;
  sourceTerm: string;
  rationale: string;
}

interface ProfilePhraseEvidence {
  maxScore: number;
  provenance: Provenance[];
  hasExact: boolean;
  hasPartial: boolean;
}

@Injectable()
export class ParserEngineService {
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

    // 1. Work History (1.0) — include attached bullet text alongside the description
    for (const job of profile.workHistories) {
      const bulletText = job.bullets?.map((b) => b.text).join(' ') ?? '';
      const text = `${job.description ?? ''} ${bulletText}`.trim();
      const keywords = this.extractKeywords(text);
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

  constructor() {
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
        keywords: [],
      };
    }

    const extractedKeywords = this.extractKeywords(jobDescription);
    const jobConceptCandidates = this.collectJobConceptCandidates(jobDescription);
    const directKeywordFrequency = new Map<string, number>();
    for (const keyword of extractedKeywords) {
      directKeywordFrequency.set(keyword.canonicalId, (directKeywordFrequency.get(keyword.canonicalId) ?? 0) + 1);
    }
    const keywordFrequency = new Map<string, number>();
    for (const candidate of jobConceptCandidates) {
      if (candidate.matchType === 'implied') {
        continue;
      }
      keywordFrequency.set(
        candidate.canonicalId,
        directKeywordFrequency.get(candidate.canonicalId) ?? (keywordFrequency.get(candidate.canonicalId) ?? 0) + 1,
      );
    }

    const groupedByCanonical = new Map<string, JobConceptCandidate[]>();
    for (const candidate of jobConceptCandidates) {
      const existing = groupedByCanonical.get(candidate.canonicalId) ?? [];
      existing.push(candidate);
      groupedByCanonical.set(candidate.canonicalId, existing);
    }

    const profileKeywords = this.mapProfileToKeywords(profile);
    const profilePhraseEvidence = this.collectProfilePhraseEvidence(profile);

    const matched: MatchedKeyword[] = [];
    const missing: MissingKeyword[] = [];
    let totalScore = 0;
    const scoredCanonicals = new Set<string>();

    const canonicalIds = Array.from(groupedByCanonical.keys()).sort((a, b) => a.localeCompare(b));
    for (const canonicalId of canonicalIds) {
      const candidates = groupedByCanonical.get(canonicalId) ?? [];
      const winner = this.pickWinningCandidate(candidates);
      if (!winner) {
        continue;
      }

      const isPriority = (keywordFrequency.get(canonicalId) ?? 0) > 1;
      const phraseEvidence = profilePhraseEvidence.get(canonicalId);
      const taxonomyEvidence = profileKeywords.get(canonicalId);

      // Prefer narrative evidence (phraseEvidence) if it exists and has non-Skill provenance
      // Otherwise fall back to taxonomy evidence, or use phrase evidence if taxonomy is also missing
      let profileInfo: { maxScore: number; provenance: Provenance[] } | undefined;
      if (phraseEvidence) {
        const hasNonSkillProvenance = phraseEvidence.provenance.some(p => p.source !== 'Skill');
        if (hasNonSkillProvenance) {
          profileInfo = { maxScore: phraseEvidence.maxScore, provenance: phraseEvidence.provenance };
        } else if (taxonomyEvidence) {
          profileInfo = taxonomyEvidence;
        } else {
          // Use phrase evidence as fallback when taxonomy doesn't have it
          // This handles phrase-concept skills (e.g., "frontend development") that exist
          // in user's skill list but aren't in taxonomy.json
          profileInfo = { maxScore: phraseEvidence.maxScore, provenance: phraseEvidence.provenance };
        }
      } else if (taxonomyEvidence) {
        profileInfo = taxonomyEvidence;
      }

      if (winner.matchType === 'implied') {
        if (scoredCanonicals.has(canonicalId)) {
          continue;
        }
        const impliedMissing: MissingKeyword = {
          canonicalId,
          isPriority: false,
          category: winner.category,
          gapType: 'implied_recommendation',
          rationale: winner.rationale,
          sourceTerms: [winner.sourceTerm],
          scoreFactors: [
            {
              kind: 'implied_recommendation',
              label: 'Advisory recommendation',
              weight: 0,
              rationale: winner.rationale,
            },
          ],
        };
        const priorityResult = this.computeRecommendationPriority(impliedMissing);
        missing.push({
          ...impliedMissing,
          priorityScore: priorityResult.priorityScore,
          priorityFactors: priorityResult.priorityFactors,
        });
        continue;
      }

      scoredCanonicals.add(canonicalId);
      if (!profileInfo) {
        const gapType: GapType = winner.matchType.startsWith('phrase') ? 'phrase_gap' : 'direct_missing';
        const missingKeyword: MissingKeyword = {
          canonicalId,
          isPriority,
          category: winner.category,
          gapType,
          rationale: this.buildMissingRationale(winner, canonicalId, isPriority, gapType),
          sourceTerms: [winner.sourceTerm],
          scoreFactors: this.buildMissingScoreFactors(gapType, winner.sourceTerm, canonicalId, isPriority),
        };
        const priorityResult = this.computeRecommendationPriority(missingKeyword);
        missing.push({
          ...missingKeyword,
          priorityScore: priorityResult.priorityScore,
          priorityFactors: priorityResult.priorityFactors,
        });
        continue;
      }

      const matchType = this.resolveFinalMatchType(winner.matchType, phraseEvidence);
      const weightedScore = profileInfo.maxScore * MATCH_TYPE_WEIGHTS[matchType];
      totalScore += weightedScore;

      // For matched keywords, compute priority factors (gapSeverity=0 since it's matched)
      const matchedForPriority: MissingKeyword = {
        canonicalId,
        isPriority,
        category: winner.category,
        gapType: 'direct_missing', // Use as placeholder, but we'll override gapSeverity
      };
      const matchedPriorityResult = this.computeRecommendationPriority(matchedForPriority);
      // Override gapSeverity to 0 since this is a matched keyword, not missing
      matchedPriorityResult.priorityFactors.gapSeverity = 0;
      matchedPriorityResult.priorityScore = matchedPriorityResult.priorityFactors.scoreImpact + matchedPriorityResult.priorityFactors.actionability + matchedPriorityResult.priorityFactors.frequency;

      matched.push({
        canonicalId,
        score: weightedScore,
        isPriority,
        provenance: profileInfo.provenance,
        category: winner.category,
        matchType,
        rationale: this.buildMatchedRationale(matchType, canonicalId, winner.sourceTerm),
        sourceTerms: [winner.sourceTerm],
        scoreFactors: this.buildScoreFactors(matchType, profileInfo.maxScore, weightedScore, isPriority, profileInfo.provenance),
        priorityScore: matchedPriorityResult.priorityScore,
        priorityFactors: matchedPriorityResult.priorityFactors,
      });
    }

    const scoreDenominator = matched.length + missing.filter((item) => item.gapType !== 'implied_recommendation').length;
    const finalScore = scoreDenominator > 0 ? Math.round((totalScore / scoreDenominator) * 100) : 0;

    const summary = this.generateSummary(finalScore, matched, missing);
    const suggestions = this.generateSuggestions(missing, profile, library);
    const breakdown = this.buildBreakdown(matched, missing);

    return {
      score: finalScore,
      summary,
      matched,
      missing,
      suggestions,
      breakdown,
      keywords: extractedKeywords,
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
      evidence: this.buildEvidence(keyword),
    }));

    const directMissingItems: BreakdownItem[] = missing
      .filter((keyword) => keyword.gapType !== 'implied_recommendation')
      .map((keyword) => ({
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

    const advisoryItems: BreakdownItem[] = missing
      .filter((keyword) => keyword.gapType === 'implied_recommendation')
      .map((keyword) => ({
        canonicalId: keyword.canonicalId,
        category: keyword.category,
        title: keyword.canonicalId,
        gapType: 'implied_recommendation',
        scoreContribution: 0,
        rationale:
          keyword.rationale ??
          `${keyword.canonicalId} is an advisory recommendation inferred from related job terms.`,
        sourceTerms: keyword.sourceTerms ?? [keyword.canonicalId],
        scoreFactors:
          keyword.scoreFactors ??
          [
            {
              kind: 'implied_recommendation',
              label: 'Advisory recommendation',
              weight: 0,
              rationale: 'Implied recommendations are intentionally excluded from numeric score credit.',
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
        items: directMissingItems,
      },
      {
        id: 'advisory',
        title: 'Advisory Signals',
        kind: 'advisory',
        items: advisoryItems,
      },
    ];
  }

  private collectJobConceptCandidates(jobDescription: string): JobConceptCandidate[] {
    const candidates: JobConceptCandidate[] = [];
    const normalized = this.normalizeText(jobDescription);
    const dedupe = new Set<string>();

    const addCandidate = (candidate: JobConceptCandidate) => {
      const key = `${candidate.canonicalId}::${candidate.matchType}::${candidate.sourceTerm.toLowerCase()}`;
      if (dedupe.has(key)) {
        return;
      }
      dedupe.add(key);
      candidates.push(candidate);
    };

    for (const exactMatch of this.extractKeywords(jobDescription)) {
      addCandidate({
        canonicalId: exactMatch.canonicalId,
        category: exactMatch.category,
        matchType: 'exact',
        sourceTerm: exactMatch.text,
        rationale: `${exactMatch.text} is a direct keyword requirement in the job description.`,
      });
    }

    for (const term of normalized.termSet) {
      const synonymEntry = findSynonymEntry(term);
      if (!synonymEntry) {
        continue;
      }
      const resolved = this.resolveCanonicalAndCategory(synonymEntry.canonical, synonymEntry.category);
      addCandidate({
        canonicalId: resolved.canonicalId,
        category: resolved.category,
        matchType: 'expanded',
        sourceTerm: term,
        rationale: `${term} maps to ${resolved.canonicalId} through curated synonym expansion.`,
      });
    }

    const resources = getParserNlpResources();
    for (const phraseEntry of resources.phraseLexicon) {
      const exactVariant = phraseEntry.variants
        .map((variant) => this.normalizeInline(variant))
        .find((variant) => normalized.termSet.has(variant));
      if (!exactVariant) {
        continue;
      }
      const resolved = this.resolveCanonicalAndCategory(phraseEntry.canonical, this.mapPhraseCategory(phraseEntry));
      addCandidate({
        canonicalId: resolved.canonicalId,
        category: resolved.category,
        matchType: 'phrase_exact',
        sourceTerm: exactVariant,
        rationale: `${exactVariant} matched a curated phrase requirement for ${resolved.canonicalId}.`,
      });
    }

    const directCandidates = candidates.filter((candidate) => candidate.matchType !== 'implied');
    for (const candidate of directCandidates) {
      const impliedEdges = [
        ...getImpliedSkillsForTerm(candidate.sourceTerm),
        ...getImpliedSkillsForTerm(candidate.canonicalId),
      ];
      for (const edge of impliedEdges) {
        const resolved = this.resolveCanonicalAndCategory(edge.implied, 'technical');
        addCandidate({
          canonicalId: resolved.canonicalId,
          category: resolved.category,
          matchType: 'implied',
          sourceTerm: candidate.sourceTerm,
          rationale: `${candidate.sourceTerm} implies ${resolved.canonicalId}: ${edge.reason}`,
        });
      }
    }

    return candidates;
  }

  private collectProfilePhraseEvidence(profile: UserProfile): Map<string, ProfilePhraseEvidence> {
    const evidenceMap = new Map<string, ProfilePhraseEvidence>();
    const resources = getParserNlpResources();

    const pushEvidence = (
      canonicalId: string,
      score: number,
      provenance: Provenance,
      quality: 'exact' | 'partial',
    ) => {
      const existing = evidenceMap.get(canonicalId) ?? {
        maxScore: 0,
        provenance: [],
        hasExact: false,
        hasPartial: false,
      };
      if (score > existing.maxScore) {
        existing.maxScore = score;
      }
      if (!existing.provenance.some((item) => item.source === provenance.source && item.detail === provenance.detail)) {
        existing.provenance.push(provenance);
      }
      if (quality === 'exact') {
        existing.hasExact = true;
      }
      if (quality === 'partial') {
        existing.hasPartial = true;
      }
      evidenceMap.set(canonicalId, existing);
    };

    const evaluateText = (text: string | null | undefined, source: SourceName, detail: string, score: number) => {
      if (!text) {
        return;
      }
      const normalized = this.normalizeText(text);
      for (const phraseEntry of resources.phraseLexicon) {
        const canonical = this.resolveCanonicalAndCategory(phraseEntry.canonical, this.mapPhraseCategory(phraseEntry)).canonicalId;
        const quality = this.getPhraseQuality(phraseEntry, normalized);
        if (!quality) {
          continue;
        }
        pushEvidence(canonical, score, { source, detail }, quality);
      }
    };

    for (const job of profile.workHistories) {
      const bulletText = job.bullets?.map((b) => b.text).join(' ') ?? '';
      const text = `${job.description ?? ''} ${bulletText}`.trim() || null;
      evaluateText(text, 'WorkHistory', `${job.title} at ${job.company}`, SOURCE_WEIGHTS.WorkHistory);
    }
    for (const project of profile.projects) {
      evaluateText(
        `${project.description ?? ''} ${project.highlights.join(' ')}`.trim(),
        'Project',
        project.name,
        SOURCE_WEIGHTS.Project,
      );
    }
    for (const skill of profile.skills) {
      const factor = PROFICIENCY_FACTORS[skill.proficiency] || 0.6;
      evaluateText(
        skill.name,
        'Skill',
        `${skill.name} (${skill.proficiency.toLowerCase()})`,
        SOURCE_WEIGHTS.Skill * factor,
      );
    }
    for (const education of profile.education) {
      evaluateText(
        `${education.degree} ${education.fieldOfStudy} ${education.description ?? ''}`.trim(),
        'Education',
        `${education.degree} at ${education.institution}`,
        SOURCE_WEIGHTS.Education,
      );
    }
    for (const training of profile.training) {
      evaluateText(
        `${training.courseName} ${training.description ?? ''}`.trim(),
        'Training',
        `${training.courseName} by ${training.provider}`,
        SOURCE_WEIGHTS.Training,
      );
    }

    return evidenceMap;
  }

  private normalizeText(text: string): NormalizedText {
    const doc = parserNlp.readDoc(text || '');
    const values = doc.tokens().out() as string[];
    const tokens = values
      .map((value) => this.normalizeInline(value))
      .filter((value) => value.length > 0);
    const ngrams = this.buildNgrams(tokens, 2, 4);
    const terms = [...tokens, ...ngrams];
    return {
      lower: this.normalizeInline(text),
      tokens,
      terms,
      tokenSet: new Set(tokens),
      termSet: new Set(terms),
    };
  }

  private buildNgrams(tokens: string[], min: number, max: number): string[] {
    const ngrams: string[] = [];
    for (let size = min; size <= max; size += 1) {
      for (let index = 0; index <= tokens.length - size; index += 1) {
        ngrams.push(tokens.slice(index, index + size).join(' '));
      }
    }
    return ngrams;
  }

  private normalizeInline(value: string): string {
    return value
      .toLowerCase()
      .replace(/[^a-z0-9+.#/ -]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private resolveCanonicalAndCategory(
    term: string,
    fallback: string,
  ): { canonicalId: string; category: string } {
    const taxonomyMatch = this.taxonomyMap.get(term.toLowerCase());
    if (taxonomyMatch) {
      return { canonicalId: taxonomyMatch.canonical, category: taxonomyMatch.category };
    }
    return { canonicalId: term, category: fallback.toUpperCase() };
  }

  private mapPhraseCategory(entry: PhraseLexiconEntry): string {
    return entry.category === 'technical_concept' ? 'TECHNICAL' : 'TECHNICAL';
  }

  private getPhraseQuality(entry: PhraseLexiconEntry, normalizedText: NormalizedText): 'exact' | 'partial' | null {
    const normalizedVariants = entry.variants.map((variant) => this.normalizeInline(variant));
    if (normalizedVariants.some((variant) => normalizedText.termSet.has(variant))) {
      return 'exact';
    }
    // For partial matching, only count meaningful (non-stopword) tokens so that
    // common words like "development" don't produce false positives.
    const allPhraseTokens = this.normalizeInline(entry.canonical).split(' ').filter(Boolean);
    const meaningfulTokens = allPhraseTokens.filter((t) => !STOPWORDS.has(t));
    // Fall back to all tokens if every token is a stopword (unlikely but safe)
    const tokensToCheck = meaningfulTokens.length > 0 ? meaningfulTokens : allPhraseTokens;
    if (tokensToCheck.length === 0) {
      return null;
    }
    let overlap = 0;
    for (const token of tokensToCheck) {
      if (normalizedText.tokenSet.has(token)) {
        overlap += 1;
      }
    }
    // Require at least half the meaningful tokens to match to avoid broad false positives
    return overlap / tokensToCheck.length >= 0.5 ? 'partial' : null;
  }

  private pickWinningCandidate(candidates: JobConceptCandidate[]): JobConceptCandidate | undefined {
    return candidates
      .slice()
      .sort((left, right) => {
        const byPriority = MATCH_TYPE_PRIORITY[right.matchType] - MATCH_TYPE_PRIORITY[left.matchType];
        if (byPriority !== 0) {
          return byPriority;
        }
        return left.sourceTerm.localeCompare(right.sourceTerm);
      })[0];
  }

  private resolveFinalMatchType(
    winnerMatchType: MatchType,
    phraseEvidence?: ProfilePhraseEvidence,
  ): MatchType {
    if (winnerMatchType !== 'phrase_exact') {
      return winnerMatchType;
    }
    if (phraseEvidence?.hasExact) {
      return 'phrase_exact';
    }
    if (phraseEvidence?.hasPartial) {
      return 'phrase_partial';
    }
    return 'phrase_exact';
  }

  private buildMatchedRationale(matchType: MatchType, canonicalId: string, sourceTerm: string): string {
    if (matchType === 'expanded') {
      return `${sourceTerm} is a curated synonym for ${canonicalId}, so the match is discounted but counted.`;
    }
    if (matchType === 'phrase_exact') {
      return `${sourceTerm} matched the full phrase concept for ${canonicalId}.`;
    }
    if (matchType === 'phrase_partial') {
      return `${sourceTerm} partially overlaps the phrase concept for ${canonicalId}, so it receives weaker credit.`;
    }
    return `${canonicalId} matched directly against resume evidence.`;
  }

  private buildMissingRationale(winner: JobConceptCandidate, canonicalId: string, isPriority: boolean, gapType: GapType): string {
    // Add phrase_gap specific rationale
    if (gapType === 'phrase_gap') {
      return `Partial match found for ${canonicalId}—you have related experience but not the exact phrase.`;
    }
    if (winner.matchType.startsWith('phrase')) {
      return `${winner.sourceTerm} indicates a phrase-level requirement for ${canonicalId}, but matching evidence was not found.`;
    }
    if (winner.matchType === 'expanded') {
      return `${winner.sourceTerm} expands to ${canonicalId}, but no supporting evidence appears in your profile.`;
    }
    // Add priority mention for keywords that appear multiple times
    if (isPriority) {
      return `${canonicalId} appears multiple times in the job description but no supporting evidence was found in your profile.`;
    }
    return `${canonicalId} appears in the job description but no supporting evidence was found in your profile.`;
  }

  private buildScoreFactors(
    matchType: MatchType,
    sourceScore: number,
    weightedScore: number,
    isPriority: boolean,
    provenance: Provenance[],
  ): ScoreFactor[] {
    const factors: ScoreFactor[] = [];

    // Factor 1 — evidence source (where the match came from and its base weight)
    const topSource = provenance[0]?.source ?? 'Skill';
    const sourceLabels: Record<string, string> = {
      WorkHistory: 'Work history',
      Project: 'Project',
      Skill: 'Skill list',
      Education: 'Education',
      Training: 'Training',
    };
    const sourceWeightPct = Math.round(sourceScore * 100);
    const sourceAdvice: Record<string, string> = {
      WorkHistory: `Strongest evidence source (${sourceWeightPct}% base weight) — no action needed.`,
      Project: `Strong evidence (${sourceWeightPct}% base weight). Adding this to a work history bullet would earn even more credit.`,
      Skill: `Skill list evidence (${sourceWeightPct}% base weight). Add a bullet to your work history that demonstrates this to earn up to 2× more credit.`,
      Education: `Education evidence (${sourceWeightPct}% base weight). Mentioning this in a work history bullet would earn more credit.`,
      Training: `Training evidence (${sourceWeightPct}% base weight). Mentioning this in a work history bullet would earn more credit.`,
    };
    factors.push({
      kind: 'provenance',
      label: `Source: ${sourceLabels[topSource] ?? topSource}`,
      weight: sourceScore,
      rationale: sourceAdvice[topSource] ?? 'Evidence found in your profile.',
    });

    // Factor 2 — match quality (how the term was matched and the multiplier applied)
    const matchTypeWeight = MATCH_TYPE_WEIGHTS[matchType];
    const matchQualityAdvice: Record<MatchType, string> = {
      exact: 'The exact keyword was found — no match quality discount applied.',
      expanded: 'Matched via a recognised synonym — 15% discount applied. Using the exact term from the job description would remove this discount.',
      phrase_exact: 'The full required phrase was found — 25% discount applied for phrase-level concepts.',
      phrase_partial: 'Only part of the required phrase was matched — 50% discount applied. Include the complete phrase in a bullet to earn full credit.',
      implied: 'Advisory only — implied skills do not contribute to the score.',
    };
    // Only show this factor when the match type actually discounts the score
    if (matchType !== 'exact') {
      factors.push({
        kind: matchType,
        label: `Match quality: ${matchType.replace('_', ' ')} (×${matchTypeWeight.toFixed(2)})`,
        weight: matchTypeWeight,
        rationale: matchQualityAdvice[matchType],
      });
    }

    // Factor 3 — final score summary (always shown so the user can see the combined result)
    factors.push({
      kind: 'provenance',
      label: `Score contribution: ${weightedScore.toFixed(2)} / 1.00`,
      weight: weightedScore,
      rationale: weightedScore >= 0.9
        ? 'Near-maximum contribution — this is well evidenced.'
        : weightedScore >= 0.5
          ? 'Good contribution. Strengthening the evidence source would push this higher.'
          : 'Low contribution. Move this to a work history bullet to significantly improve your score.',
    });

    // Factor 4 — priority signal (only when the term appears multiple times in the JD)
    if (isPriority) {
      factors.push({
        kind: 'priority',
        label: 'High-priority requirement',
        weight: 1,
        rationale: 'This term appears multiple times in the job description — it is a key requirement for this role.',
      });
    }

    return factors;
  }

  private buildMissingScoreFactors(gapType: GapType, sourceTerm: string, canonicalId: string, isPriority: boolean): ScoreFactor[] {
    const factors: ScoreFactor[] = [];

    if (gapType === 'phrase_gap') {
      factors.push({
        kind: 'phrase_gap',
        label: 'Phrase not found',
        weight: 0,
        rationale: `The job requires the phrase "${sourceTerm}" but it was not found in your resume. Add it verbatim to a work history bullet to close this gap.`,
      });
    } else {
      factors.push({
        kind: 'direct_missing',
        label: 'Not found in profile',
        weight: 0,
        rationale: `"${canonicalId}" does not appear anywhere in your profile. Add a bullet point or skill that demonstrates experience with this.`,
      });
    }

    if (isPriority) {
      factors.push({
        kind: 'priority',
        label: 'High-priority requirement',
        weight: 1,
        rationale: 'This term appears multiple times in the job description — closing this gap would have a significant impact on your score.',
      });
    }

    return factors;
  }

  private buildEvidence(keyword: MatchedKeyword): EvidenceDetail[] {
    return [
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
      if (m.gapType === 'implied_recommendation') {
        continue;
      }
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
          rationale: 'You have this skill—just add it to your resume',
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
          rationale: 'Add this content from your bullet library',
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
          rationale: 'Create new content to demonstrate this skill',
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

  /**
   * Compute priority score for a missing keyword/suggestion
   * Scoring algorithm:
   * - gapSeverity: direct_missing=40, phrase_gap=25, implied_recommendation=0
   * - scoreImpact: isPriority=true ? 30 : 15
   * - actionability: EXISTING_SKILL=20, EXISTING_BULLET=15, CONTENT_GAP=5, implied_recommendation=0
   * - frequency: isPriority=true ? 10 : 0
   */
  computeRecommendationPriority(missing: MissingKeyword, suggestion?: Suggestion): PriorityScoreResult {
    // Factor 1: gapSeverity based on gapType
    let gapSeverity: number;
    switch (missing.gapType) {
      case 'direct_missing':
        gapSeverity = 40;
        break;
      case 'phrase_gap':
        gapSeverity = 25;
        break;
      case 'implied_recommendation':
        gapSeverity = 0;
        break;
      default:
        gapSeverity = 40;
    }

    // Factor 2: scoreImpact based on isPriority
    const scoreImpact = missing.isPriority ? 30 : 15;

    // Factor 3: actionability based on suggestion category or gapType
    let actionability: number;
    if (missing.gapType === 'implied_recommendation') {
      actionability = 0;
    } else if (suggestion) {
      switch (suggestion.category) {
        case SuggestionCategory.EXISTING_SKILL:
          actionability = 20;
          break;
        case SuggestionCategory.EXISTING_BULLET:
          actionability = 15;
          break;
        case SuggestionCategory.CONTENT_GAP:
          actionability = 5;
          break;
        default:
          actionability = 0;
      }
    } else {
      actionability = 0;
    }

    // Factor 4: frequency based on isPriority
    const frequency = missing.isPriority ? 10 : 0;

    // Total priorityScore is the sum of all factors
    const priorityScore = gapSeverity + scoreImpact + actionability + frequency;

    return {
      priorityScore,
      priorityFactors: {
        gapSeverity,
        scoreImpact,
        actionability,
        frequency,
      },
    };
  }
}
