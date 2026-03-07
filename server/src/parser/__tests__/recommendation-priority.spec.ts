import { Test, TestingModule } from '@nestjs/testing';
import { ParserEngineService } from '../parser-engine.service';
import { MissingKeyword, Suggestion, SuggestionCategory, ActionType, GapType } from '../types';

describe('ParserEngineService - computeRecommendationPriority', () => {
  let service: ParserEngineService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ParserEngineService],
    }).compile();

    service = module.get<ParserEngineService>(ParserEngineService);
  });

  describe('gapSeverity calculation', () => {
    it('should return 40 for direct_missing gapType', () => {
      const missing: MissingKeyword = {
        canonicalId: 'React',
        isPriority: false,
        category: 'TECHNICAL',
        gapType: 'direct_missing',
      };

      // @ts-ignore - accessing private method for testing
      const result = service.computeRecommendationPriority(missing);
      expect(result.priorityFactors.gapSeverity).toBe(40);
    });

    it('should return 25 for phrase_gap gapType', () => {
      const missing: MissingKeyword = {
        canonicalId: 'React',
        isPriority: false,
        category: 'TECHNICAL',
        gapType: 'phrase_gap',
      };

      // @ts-ignore - accessing private method for testing
      const result = service.computeRecommendationPriority(missing);
      expect(result.priorityFactors.gapSeverity).toBe(25);
    });

    it('should return 0 for implied_recommendation gapType', () => {
      const missing: MissingKeyword = {
        canonicalId: 'React',
        isPriority: false,
        category: 'TECHNICAL',
        gapType: 'implied_recommendation',
      };

      // @ts-ignore - accessing private method for testing
      const result = service.computeRecommendationPriority(missing);
      expect(result.priorityFactors.gapSeverity).toBe(0);
    });
  });

  describe('scoreImpact calculation', () => {
    it('should return 30 when isPriority is true', () => {
      const missing: MissingKeyword = {
        canonicalId: 'React',
        isPriority: true,
        category: 'TECHNICAL',
        gapType: 'direct_missing',
      };

      // @ts-ignore - accessing private method for testing
      const result = service.computeRecommendationPriority(missing);
      expect(result.priorityFactors.scoreImpact).toBe(30);
    });

    it('should return 15 when isPriority is false', () => {
      const missing: MissingKeyword = {
        canonicalId: 'React',
        isPriority: false,
        category: 'TECHNICAL',
        gapType: 'direct_missing',
      };

      // @ts-ignore - accessing private method for testing
      const result = service.computeRecommendationPriority(missing);
      expect(result.priorityFactors.scoreImpact).toBe(15);
    });
  });

  describe('actionability calculation based on suggestion category', () => {
    it('should return 20 for EXISTING_SKILL suggestion', () => {
      const missing: MissingKeyword = {
        canonicalId: 'React',
        isPriority: false,
        category: 'TECHNICAL',
        gapType: 'direct_missing',
      };

      const suggestion: Suggestion = {
        id: 's-1',
        keyword: 'React',
        category: SuggestionCategory.EXISTING_SKILL,
        action: ActionType.UPDATE_SKILLS,
        title: 'Add React skill',
        description: 'Add your React skill to resume',
        metadata: {},
      };

      // @ts-ignore - accessing private method for testing
      const result = service.computeRecommendationPriority(missing, suggestion);
      expect(result.priorityFactors.actionability).toBe(20);
    });

    it('should return 15 for EXISTING_BULLET suggestion', () => {
      const missing: MissingKeyword = {
        canonicalId: 'React',
        isPriority: false,
        category: 'TECHNICAL',
        gapType: 'direct_missing',
      };

      const suggestion: Suggestion = {
        id: 's-1',
        keyword: 'React',
        category: SuggestionCategory.EXISTING_BULLET,
        action: ActionType.ADD_TO_RESUME,
        title: 'Add React bullet',
        description: 'Add existing bullet to resume',
        metadata: {},
      };

      // @ts-ignore - accessing private method for testing
      const result = service.computeRecommendationPriority(missing, suggestion);
      expect(result.priorityFactors.actionability).toBe(15);
    });

    it('should return 5 for CONTENT_GAP suggestion', () => {
      const missing: MissingKeyword = {
        canonicalId: 'React',
        isPriority: false,
        category: 'TECHNICAL',
        gapType: 'direct_missing',
      };

      const suggestion: Suggestion = {
        id: 's-1',
        keyword: 'React',
        category: SuggestionCategory.CONTENT_GAP,
        action: ActionType.CREATE_CONTENT,
        title: 'Create React content',
        description: 'Create new content for React',
        metadata: {},
      };

      // @ts-ignore - accessing private method for testing
      const result = service.computeRecommendationPriority(missing, suggestion);
      expect(result.priorityFactors.actionability).toBe(5);
    });

    it('should return 0 for implied_recommendation gapType (no suggestion)', () => {
      const missing: MissingKeyword = {
        canonicalId: 'React',
        isPriority: false,
        category: 'TECHNICAL',
        gapType: 'implied_recommendation',
      };

      // @ts-ignore - accessing private method for testing
      const result = service.computeRecommendationPriority(missing);
      expect(result.priorityFactors.actionability).toBe(0);
    });
  });

  describe('frequency calculation', () => {
    it('should return 10 when isPriority is true', () => {
      const missing: MissingKeyword = {
        canonicalId: 'React',
        isPriority: true,
        category: 'TECHNICAL',
        gapType: 'direct_missing',
      };

      // @ts-ignore - accessing private method for testing
      const result = service.computeRecommendationPriority(missing);
      expect(result.priorityFactors.frequency).toBe(10);
    });

    it('should return 0 when isPriority is false', () => {
      const missing: MissingKeyword = {
        canonicalId: 'React',
        isPriority: false,
        category: 'TECHNICAL',
        gapType: 'direct_missing',
      };

      // @ts-ignore - accessing private method for testing
      const result = service.computeRecommendationPriority(missing);
      expect(result.priorityFactors.frequency).toBe(0);
    });
  });

  describe('total priorityScore calculation', () => {
    it('should calculate correct total for direct_missing priority keyword', () => {
      const missing: MissingKeyword = {
        canonicalId: 'React',
        isPriority: true,
        category: 'TECHNICAL',
        gapType: 'direct_missing',
      };

      // @ts-ignore - accessing private method for testing
      const result = service.computeRecommendationPriority(missing);
      // gapSeverity: 40 + scoreImpact: 30 + actionability: 0 (no suggestion) + frequency: 10 = 80
      expect(result.priorityScore).toBe(80);
    });

    it('should calculate correct total for phrase_gap non-priority with EXISTING_SKILL', () => {
      const missing: MissingKeyword = {
        canonicalId: 'React',
        isPriority: false,
        category: 'TECHNICAL',
        gapType: 'phrase_gap',
      };

      const suggestion: Suggestion = {
        id: 's-1',
        keyword: 'React',
        category: SuggestionCategory.EXISTING_SKILL,
        action: ActionType.UPDATE_SKILLS,
        title: 'Add React skill',
        description: 'Add your React skill to resume',
        metadata: {},
      };

      // @ts-ignore - accessing private method for testing
      const result = service.computeRecommendationPriority(missing, suggestion);
      // gapSeverity: 25 + scoreImpact: 15 + actionability: 20 + frequency: 0 = 60
      expect(result.priorityScore).toBe(60);
    });

    it('should calculate correct total for implied_recommendation', () => {
      const missing: MissingKeyword = {
        canonicalId: 'React',
        isPriority: false,
        category: 'TECHNICAL',
        gapType: 'implied_recommendation',
      };

      // @ts-ignore - accessing private method for testing
      const result = service.computeRecommendationPriority(missing);
      // gapSeverity: 0 + scoreImpact: 15 + actionability: 0 + frequency: 0 = 15
      expect(result.priorityScore).toBe(15);
    });
  });
});
