import { Test, TestingModule } from '@nestjs/testing';
import { ParserService } from './parser.service';
import { BulletsService } from '../bullets/bullets.service';
import { PrismaService } from '../prisma/prisma.service';
import { ParserEngineService } from './parser-engine.service';
import {
  UserProfile,
  Proficiency,
  SuggestionCategory,
  BulletLibrary,
  KeywordAnalysis,
} from './types';

const mockBulletsService = {
  findAll: jest.fn(),
};

const mockPrismaService = {};

describe('ParserService', () => {
  let service: ParserService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ParserService,
        ParserEngineService,
        { provide: BulletsService, useValue: mockBulletsService },
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<ParserService>(ParserService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('analyzeJobDescription for suggestions', () => {
    const library: BulletLibrary = { bullets: [] };

    it('should score a skill-list keyword as matched (not generate EXISTING_SKILL suggestion)', () => {
      // GraphQL is mentioned twice, making it a priority keyword.
      const jobDescription = 'We need a developer with experience in TypeScript and GraphQL. Strong GraphQL skills required.';
      const userProfile: UserProfile = {
        skills: [{ name: 'TypeScript', proficiency: Proficiency.ADVANCED }],
        workHistories: [],
        projects: [],
        education: [],
        training: [],
      };

      const analysis: KeywordAnalysis = service.analyzeJobDescription(jobDescription, userProfile, library);

      // TypeScript is in the skill list → should appear in matched, not missing
      const tsMatched = analysis.matched.find(m => m.canonicalId === 'TypeScript');
      expect(tsMatched).toBeDefined();

      // No EXISTING_SKILL suggestion needed — it's already matched
      const tsSuggestion = analysis.suggestions.find(s => s.keyword === 'TypeScript' && s.category === SuggestionCategory.EXISTING_SKILL);
      expect(tsSuggestion).toBeUndefined();

      // GraphQL is a priority keyword not in the profile → CONTENT_GAP suggestion
      const gqlSuggestion = analysis.suggestions.find(s => s.keyword === 'GraphQL');
      expect(gqlSuggestion).toBeDefined();
      expect(gqlSuggestion.category).toBe(SuggestionCategory.CONTENT_GAP);
    });

    it('should continue to generate CONTENT_GAP for priority keywords not in profile', () => {
      const jobDescription = 'We need a developer with experience in Java. Strong Java skills required.';
       const userProfile: UserProfile = {
        skills: [],
        workHistories: [],
        projects: [],
        education: [],
        training: [],
      };

      const analysis: KeywordAnalysis = service.analyzeJobDescription(jobDescription, userProfile, library);
      const suggestions = analysis.suggestions;

      const javaSuggestion = suggestions.find(s => s.keyword === 'Java');
      expect(javaSuggestion).toBeDefined();
      expect(javaSuggestion.category).toBe(SuggestionCategory.CONTENT_GAP);
    });

    // Task 2: Edge case tests
    describe('Edge cases for EXISTING_SKILL suggestions', () => {
      it('should not generate EXISTING_SKILL suggestions for empty skills array', () => {
        // Use priority keywords (mentioned twice) to trigger CONTENT_GAP generation
        const jobDescription = 'We need a developer with experience in TypeScript and Java. Strong TypeScript and Java skills required.';
        const userProfile: UserProfile = {
          skills: [],
          workHistories: [],
          projects: [],
          education: [],
          training: [],
        };

        const analysis: KeywordAnalysis = service.analyzeJobDescription(jobDescription, userProfile, library);
        const suggestions = analysis.suggestions;

        // Should only have CONTENT_GAP suggestions, no EXISTING_SKILL
        const existingSkillSuggestions = suggestions.filter(s => s.category === SuggestionCategory.EXISTING_SKILL);
        expect(existingSkillSuggestions).toHaveLength(0);

        // Should have CONTENT_GAP for both priority keywords
        const tsSuggestion = suggestions.find(s => s.keyword === 'TypeScript');
        expect(tsSuggestion?.category).toBe(SuggestionCategory.CONTENT_GAP);

        const javaSuggestion = suggestions.find(s => s.keyword === 'Java');
        expect(javaSuggestion?.category).toBe(SuggestionCategory.CONTENT_GAP);
      });

      it('should match profile skills case-insensitively and score them as matched', () => {
        // Job description has "typescript" but profile has "TypeScript"
        const jobDescription = 'We need a developer with experience in typescript and python. Strong skills required.';
        const userProfile: UserProfile = {
          skills: [
            { name: 'TypeScript', proficiency: Proficiency.ADVANCED },
            { name: 'Python', proficiency: Proficiency.INTERMEDIATE },
          ],
          workHistories: [],
          projects: [],
          education: [],
          training: [],
        };

        const analysis: KeywordAnalysis = service.analyzeJobDescription(jobDescription, userProfile, library);

        // Both should appear in matched since they're in the skill profile
        const tsMatched = analysis.matched.find(m => m.canonicalId.toLowerCase() === 'typescript');
        expect(tsMatched).toBeDefined();

        const pythonMatched = analysis.matched.find(m => m.canonicalId.toLowerCase() === 'python');
        expect(pythonMatched).toBeDefined();
      });

      it('should score all matching profile skills as matched', () => {
        const jobDescription = 'We need a developer with experience in TypeScript, Python, React and Node.js. Strong skills required.';
        const userProfile: UserProfile = {
          skills: [
            { name: 'TypeScript', proficiency: Proficiency.ADVANCED },
            { name: 'Python', proficiency: Proficiency.INTERMEDIATE },
            { name: 'React', proficiency: Proficiency.ADVANCED },
            { name: 'Node.js', proficiency: Proficiency.INTERMEDIATE },
          ],
          workHistories: [],
          projects: [],
          education: [],
          training: [],
        };

        const analysis: KeywordAnalysis = service.analyzeJobDescription(jobDescription, userProfile, library);

        // All 4 profile skills should appear in matched
        expect(analysis.matched).toHaveLength(4);
        // Note: "Node.js" in the JD also expands "js" → JavaScript via synonym, which is not in the profile
        const unexpectedMissing = analysis.missing
          .filter(m => m.gapType !== 'implied_recommendation')
          .filter(m => !['JavaScript'].includes(m.canonicalId));
        expect(unexpectedMissing).toHaveLength(0);
      });

      it('should score profile skills as matched and generate CONTENT_GAP for missing priority keywords', () => {
        // Use priority keywords (mentioned twice) to trigger CONTENT_GAP generation for non-profile skills
        const jobDescription = 'We need a developer with experience in TypeScript, Python, AWS and Docker. Strong TypeScript, Python, AWS and Docker skills required.';
        const userProfile: UserProfile = {
          skills: [
            { name: 'TypeScript', proficiency: Proficiency.ADVANCED },
            { name: 'Python', proficiency: Proficiency.INTERMEDIATE },
          ],
          workHistories: [],
          projects: [],
          education: [],
          training: [],
        };

        const analysis: KeywordAnalysis = service.analyzeJobDescription(jobDescription, userProfile, library);

        // TypeScript and Python are in the skill profile → matched
        expect(analysis.matched.some(m => m.canonicalId.toLowerCase() === 'typescript')).toBe(true);
        expect(analysis.matched.some(m => m.canonicalId.toLowerCase() === 'python')).toBe(true);

        // AWS and Docker are priority keywords not in profile → CONTENT_GAP suggestions
        const contentGapSuggestions = analysis.suggestions.filter(s => s.category === SuggestionCategory.CONTENT_GAP);
        expect(contentGapSuggestions.some(s => s.keyword.toLowerCase() === 'aws')).toBe(true);
        expect(contentGapSuggestions.some(s => s.keyword.toLowerCase() === 'docker')).toBe(true);
      });

      it('should score a priority keyword that exists in profile as matched (not CONTENT_GAP)', () => {
        // GraphQL is mentioned twice - priority keyword
        const jobDescription = 'We need a developer with strong GraphQL skills. GraphQL experience required.';
        const userProfile: UserProfile = {
          skills: [
            { name: 'GraphQL', proficiency: Proficiency.ADVANCED },
          ],
          workHistories: [],
          projects: [],
          education: [],
          training: [],
        };

        const analysis: KeywordAnalysis = service.analyzeJobDescription(jobDescription, userProfile, library);

        // Priority keyword in profile → matched, not missing
        const graphqlMatched = analysis.matched.find(m => m.canonicalId.toLowerCase() === 'graphql');
        expect(graphqlMatched).toBeDefined();
        expect(graphqlMatched?.isPriority).toBe(true);

        // Should not have CONTENT_GAP for GraphQL
        const contentGapGql = analysis.suggestions.find(s => s.keyword.toLowerCase() === 'graphql' && s.category === SuggestionCategory.CONTENT_GAP);
        expect(contentGapGql).toBeUndefined();
      });
    });

    // Skills in the profile now score as matched — verify matched item properties
    describe('skill-list matched item properties', () => {
      it('should include skill provenance on matched item', () => {
        const jobDescription = 'We need a developer with experience in TypeScript.';
        const userProfile: UserProfile = {
          skills: [{ name: 'TypeScript', proficiency: Proficiency.ADVANCED }],
          workHistories: [],
          projects: [],
          education: [],
          training: [],
        };

        const analysis: KeywordAnalysis = service.analyzeJobDescription(jobDescription, userProfile, library);
        const matched = analysis.matched.find(m => m.canonicalId === 'TypeScript');

        expect(matched).toBeDefined();
        expect(matched?.provenance.some(p => p.source === 'Skill')).toBe(true);
      });

      it('should produce a positive score for a skill-list match', () => {
        const jobDescription = 'We need a developer with experience in TypeScript.';
        const userProfile: UserProfile = {
          skills: [{ name: 'TypeScript', proficiency: Proficiency.ADVANCED }],
          workHistories: [],
          projects: [],
          education: [],
          training: [],
        };

        const analysis: KeywordAnalysis = service.analyzeJobDescription(jobDescription, userProfile, library);
        const matched = analysis.matched.find(m => m.canonicalId === 'TypeScript');

        expect(matched?.score).toBeGreaterThan(0);
        expect(analysis.score).toBeGreaterThan(0);
      });

      it('should have unique IDs for all suggestions', () => {
        const jobDescription = 'We need a developer with experience in TypeScript, Python, React and Java. Strong Java skills required.';
        const userProfile: UserProfile = {
          skills: [
            { name: 'TypeScript', proficiency: Proficiency.ADVANCED },
            { name: 'Python', proficiency: Proficiency.INTERMEDIATE },
            { name: 'React', proficiency: Proficiency.ADVANCED },
          ],
          workHistories: [],
          projects: [],
          education: [],
          training: [],
        };

        const analysis: KeywordAnalysis = service.analyzeJobDescription(jobDescription, userProfile, library);

        const ids = analysis.suggestions.map(s => s.id);
        const uniqueIds = new Set(ids);
        expect(uniqueIds.size).toBe(ids.length);
      });
    });
  });

  describe('analysis transparency groups', () => {
    it('separates direct missing gaps from advisory implied recommendations', () => {
      const analysis = service.analyzeJobDescription(
        'Need React and GraphQL experience.',
        {
          skills: [],
          workHistories: [],
          projects: [],
          education: [],
          training: [],
        },
        { bullets: [] },
      );

      const missingGroup = analysis.breakdown.find((group) => group.id === 'missing');
      const advisoryGroup = analysis.breakdown.find((group) => group.id === 'advisory');

      expect(missingGroup).toBeDefined();
      expect(advisoryGroup).toBeDefined();

      expect(missingGroup?.items.some((item) => item.gapType === 'direct_missing')).toBe(true);
      expect(advisoryGroup?.items.every((item) => item.gapType === 'implied_recommendation')).toBe(true);
      expect(advisoryGroup?.items.every((item) => item.scoreContribution === 0)).toBe(true);
    });

    it('includes implied rationale with triggering source term', () => {
      const analysis = service.analyzeJobDescription(
        'Need React experience.',
        {
          skills: [],
          workHistories: [],
          projects: [],
          education: [],
          training: [],
        },
      );

      const advisoryGroup = analysis.breakdown.find((group) => group.id === 'advisory');
      const implied = advisoryGroup?.items.find((item) => item.gapType === 'implied_recommendation');

      expect(implied).toBeDefined();
      expect(implied?.rationale).toContain('React');
      expect(implied?.scoreFactors[0]?.weight).toBe(0);
    });
  });
});
