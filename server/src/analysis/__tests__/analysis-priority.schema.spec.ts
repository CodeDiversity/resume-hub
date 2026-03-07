import { MissingKeywordSchema, MatchedKeywordSchema } from '@shared/analysis.schema';

describe('Analysis Schema - Priority Score Extensions', () => {
  describe('MissingKeywordSchema', () => {
    it('should accept valid MissingKeyword with priorityScore and priorityFactors', () => {
      const missingKeyword = {
        canonicalId: 'React',
        isPriority: true,
        category: 'TECHNICAL',
        gapType: 'direct_missing' as const,
        priorityScore: 70,
        priorityFactors: {
          gapSeverity: 40,
          scoreImpact: 30,
          actionability: 0,
          frequency: 0,
        },
        rationale: 'React is required but not found',
        sourceTerms: ['React'],
        scoreFactors: [],
      };

      const result = MissingKeywordSchema.safeParse(missingKeyword);
      expect(result.success).toBe(true);
    });

    it('should accept MissingKeyword without priorityScore (backward compatibility)', () => {
      const missingKeyword = {
        canonicalId: 'React',
        isPriority: true,
        category: 'TECHNICAL',
        gapType: 'direct_missing' as const,
        rationale: 'React is required but not found',
        sourceTerms: ['React'],
        scoreFactors: [],
      };

      const result = MissingKeywordSchema.safeParse(missingKeyword);
      expect(result.success).toBe(true);
    });

    it('should validate priorityScore is a number', () => {
      const missingKeyword = {
        canonicalId: 'React',
        isPriority: true,
        category: 'TECHNICAL',
        gapType: 'direct_missing' as const,
        priorityScore: 'invalid' as unknown as number,
        priorityFactors: {
          gapSeverity: 40,
          scoreImpact: 30,
          actionability: 0,
          frequency: 0,
        },
      };

      const result = MissingKeywordSchema.safeParse(missingKeyword);
      expect(result.success).toBe(false);
    });

    it('should validate priorityFactors structure', () => {
      const missingKeyword = {
        canonicalId: 'React',
        isPriority: true,
        category: 'TECHNICAL',
        gapType: 'direct_missing' as const,
        priorityScore: 70,
        priorityFactors: {
          gapSeverity: 40,
          scoreImpact: 30,
          actionability: 20,
          frequency: 10,
        },
      };

      const result = MissingKeywordSchema.safeParse(missingKeyword);
      expect(result.success).toBe(true);

      if (result.success) {
        expect(result.data.priorityFactors).toEqual({
          gapSeverity: 40,
          scoreImpact: 30,
          actionability: 20,
          frequency: 10,
        });
      }
    });
  });

  describe('MatchedKeywordSchema', () => {
    it('should accept valid MatchedKeyword with priorityScore and priorityFactors', () => {
      const matchedKeyword = {
        canonicalId: 'React',
        score: 1.0,
        isPriority: true,
        provenance: [{ source: 'Skill', detail: 'React' }],
        category: 'TECHNICAL',
        matchType: 'exact' as const,
        priorityScore: 85,
        priorityFactors: {
          gapSeverity: 0,
          scoreImpact: 30,
          actionability: 20,
          frequency: 10,
        },
        rationale: 'React found in skills',
        sourceTerms: ['React'],
        scoreFactors: [],
      };

      const result = MatchedKeywordSchema.safeParse(matchedKeyword);
      expect(result.success).toBe(true);
    });

    it('should accept MatchedKeyword without priorityScore (backward compatibility)', () => {
      const matchedKeyword = {
        canonicalId: 'React',
        score: 1.0,
        isPriority: true,
        provenance: [{ source: 'Skill', detail: 'React' }],
        category: 'TECHNICAL',
        matchType: 'exact' as const,
        rationale: 'React found in skills',
        sourceTerms: ['React'],
        scoreFactors: [],
      };

      const result = MatchedKeywordSchema.safeParse(matchedKeyword);
      expect(result.success).toBe(true);
    });

    it('should validate priorityFactors on MatchedKeyword', () => {
      const matchedKeyword = {
        canonicalId: 'React',
        score: 1.0,
        isPriority: true,
        provenance: [{ source: 'Skill', detail: 'React' }],
        category: 'TECHNICAL',
        matchType: 'exact' as const,
        priorityScore: 85,
        priorityFactors: {
          gapSeverity: 0,
          scoreImpact: 30,
          actionability: 20,
          frequency: 10,
        },
      };

      const result = MatchedKeywordSchema.safeParse(matchedKeyword);
      expect(result.success).toBe(true);

      if (result.success) {
        expect(result.data.priorityFactors).toEqual({
          gapSeverity: 0,
          scoreImpact: 30,
          actionability: 20,
          frequency: 10,
        });
      }
    });
  });
});
