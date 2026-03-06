import type {
  BreakdownGroup,
  GapType,
  JobAnalysis as CanonicalJobAnalysis,
  MatchType,
  Provenance,
  ScoreFactor,
  Suggestion,
} from '@shared/analysis.schema';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface AnalysisMatchedKeyword {
  canonicalId: string;
  score: number;
  isPriority: boolean;
  category: string;
  provenance?: Provenance[];
  matchType?: MatchType;
  rationale?: string;
  sourceTerms?: string[];
  scoreFactors?: ScoreFactor[];
}

export interface AnalysisMissingKeyword {
  canonicalId: string;
  isPriority: boolean;
  category: string;
  gapType?: GapType;
  rationale?: string;
  sourceTerms?: string[];
  scoreFactors?: ScoreFactor[];
}

export interface KeywordAnalysis {
  score?: CanonicalJobAnalysis['score'];
  summary?: CanonicalJobAnalysis['summary'];
  matched?: AnalysisMatchedKeyword[];
  missing?: AnalysisMissingKeyword[];
  suggestions?: Suggestion[];
  breakdown?: BreakdownGroup[];
  keywords: string[];
  responsibilities: string[];
  coverageScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  bulletSuggestions: string[];
}

type ParserCompatibilityPayload = Partial<CanonicalJobAnalysis> & {
  matched?: AnalysisMatchedKeyword[];
  missing?: AnalysisMissingKeyword[];
  suggestions?: Suggestion[];
  breakdown?: BreakdownGroup[];
  keywords?: string[];
  responsibilities?: string[];
  coverageScore?: number;
  matchedKeywords?: string[];
  missingKeywords?: string[];
  bulletSuggestions?: string[];
};

function mapKeywordAnalysis(payload: ParserCompatibilityPayload): KeywordAnalysis {
  const matchedKeywords = payload.matchedKeywords ?? payload.matched?.map((item) => item.canonicalId) ?? [];
  const missingKeywords = payload.missingKeywords ?? payload.missing?.map((item) => item.canonicalId) ?? [];
  const bulletSuggestions =
    payload.bulletSuggestions ??
    payload.suggestions?.map((suggestion) => suggestion.title || suggestion.description || suggestion.keyword) ??
    [];
  const responsibilities = payload.responsibilities ?? [];
  const keywords =
    payload.keywords ??
    Array.from(new Set([...matchedKeywords, ...missingKeywords]));
  const coverageScore = payload.coverageScore ?? payload.score ?? 0;

  return {
    ...payload,
    keywords,
    responsibilities,
    coverageScore,
    matchedKeywords,
    missingKeywords,
    bulletSuggestions,
  } as KeywordAnalysis;
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function analyzeJobDescription(jobId: string): Promise<KeywordAnalysis> {
  const response = await fetch(`${API_BASE}/parser/analyze`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ jobId }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to analyze job description' }));
    throw new Error(error.message || 'Failed to analyze job description');
  }

  const payload = await response.json() as ParserCompatibilityPayload;
  return mapKeywordAnalysis(payload);
}
