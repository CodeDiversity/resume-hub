import { beforeEach, describe, expect, it, vi } from 'vitest';
import { analyzeJobDescription } from '@/services/parser';

describe('parser service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', vi.fn());
    localStorage.clear();
  });

  it('maps the enriched backend payload into the legacy parser view shape', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        score: 82,
        summary: 'Strong match',
        matched: [{ canonicalId: 'React', score: 1, isPriority: false, category: 'TECHNICAL' }],
        missing: [{ canonicalId: 'GraphQL', isPriority: true, category: 'TECHNICAL' }],
        suggestions: [
          {
            id: 'suggestion-1',
            keyword: 'GraphQL',
            category: 'CONTENT_GAP',
            action: 'CREATE_CONTENT',
            title: 'Add GraphQL evidence',
            description: 'Show GraphQL project work',
            metadata: {},
          },
        ],
        breakdown: [],
      }),
    } as Response);

    const result = await analyzeJobDescription('job-123');

    expect(result.coverageScore).toBe(82);
    expect(result.matchedKeywords).toEqual(['React']);
    expect(result.missingKeywords).toEqual(['GraphQL']);
    expect(result.keywords).toEqual(['React', 'GraphQL']);
    expect(result.bulletSuggestions).toEqual(['Add GraphQL evidence']);
    expect(result.responsibilities).toEqual([]);
  });
});
