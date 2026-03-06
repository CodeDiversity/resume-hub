const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface AnalysisScoreFactor {
  kind: string;
  label: string;
  weight: number;
  rationale: string;
}

export interface AnalysisBreakdownEvidence {
  type: string;
  sourceTerm: string;
  matchedTerm: string;
  canonicalId: string;
  rationale: string;
  weight: number;
}

export interface AnalysisBreakdownItem {
  canonicalId: string;
  category: string;
  title: string;
  matchType?: string;
  gapType?: string;
  scoreContribution: number;
  rationale: string;
  sourceTerms: string[];
  scoreFactors: AnalysisScoreFactor[];
  evidence: AnalysisBreakdownEvidence[];
}

export interface AnalysisBreakdownGroup {
  id: string;
  title: string;
  kind: 'matched' | 'missing' | 'advisory';
  items: AnalysisBreakdownItem[];
}

export interface AnalysisMatchedKeyword {
  canonicalId: string;
  score: number;
  isPriority: boolean;
  category: string;
  matchType?: string;
  rationale?: string;
  sourceTerms?: string[];
  scoreFactors?: AnalysisScoreFactor[];
}

export interface AnalysisMissingKeyword {
  canonicalId: string;
  isPriority: boolean;
  category: string;
  gapType?: string;
  rationale?: string;
  sourceTerms?: string[];
  scoreFactors?: AnalysisScoreFactor[];
}

export interface AnalysisSuggestion {
  id: string;
  keyword: string;
  category: string;
  action: string;
  title: string;
  description: string;
  metadata: Record<string, string | undefined>;
}

export interface KeywordAnalysis {
  score?: number;
  summary?: string;
  matched?: AnalysisMatchedKeyword[];
  missing?: AnalysisMissingKeyword[];
  suggestions?: AnalysisSuggestion[];
  breakdown?: AnalysisBreakdownGroup[];
  keywords: string[];
  responsibilities: string[];
  coverageScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  bulletSuggestions: string[];
}

function mapKeywordAnalysis(payload: Partial<KeywordAnalysis>): KeywordAnalysis {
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

  const payload = await response.json();
  return mapKeywordAnalysis(payload);
}
