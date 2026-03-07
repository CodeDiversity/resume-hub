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

    it('should generate an EXISTING_SKILL suggestion for a missing keyword that is in the user profile', () => {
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

      const suggestions = analysis.suggestions;

      // Expect a suggestion for TypeScript because it's in the profile but not in the resume text (which is empty in this test).
      const tsSuggestion = suggestions.find(s => s.keyword === 'TypeScript');
      expect(tsSuggestion).toBeDefined();
      expect(tsSuggestion.category).toBe(SuggestionCategory.EXISTING_SKILL);
      expect(tsSuggestion.title).toBe('Add your existing TypeScript skill');

      // Expect a CONTENT_GAP suggestion for GraphQL because it's a priority keyword and not in the profile.
      const gqlSuggestion = suggestions.find(s => s.keyword === 'GraphQL');
      expect(gqlSuggestion).toBeDefined();
      expect(gqlSuggestion.category).toBe(SuggestionCategory.CONTENT_GAP);

      // Should not have a CONTENT_GAP suggestion for TypeScript
      const tsContentGapSuggestion = suggestions.find(s => s.keyword === 'TypeScript' && s.category === SuggestionCategory.CONTENT_GAP);
      expect(tsContentGapSuggestion).toBeUndefined();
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

      it('should match profile skill to missing keyword case-insensitively', () => {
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

        // Both should be EXISTING_SKILL since they're in profile
        const tsSuggestion = analysis.suggestions.find(s => s.keyword.toLowerCase() === 'typescript');
        expect(tsSuggestion?.category).toBe(SuggestionCategory.EXISTING_SKILL);

        const pythonSuggestion = analysis.suggestions.find(s => s.keyword.toLowerCase() === 'python');
        expect(pythonSuggestion?.category).toBe(SuggestionCategory.EXISTING_SKILL);
      });

      it('should generate EXISTING_SKILL for multiple matching profile skills', () => {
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
        const existingSkillSuggestions = analysis.suggestions.filter(s => s.category === SuggestionCategory.EXISTING_SKILL);

        // Should have EXISTING_SKILL for all 4 profile skills
        expect(existingSkillSuggestions).toHaveLength(4);
      });

      it('should generate mixed EXISTING_SKILL and CONTENT_GAP suggestions', () => {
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

        const existingSkillSuggestions = analysis.suggestions.filter(s => s.category === SuggestionCategory.EXISTING_SKILL);
        const contentGapSuggestions = analysis.suggestions.filter(s => s.category === SuggestionCategory.CONTENT_GAP);

        // TypeScript and Python should be EXISTING_SKILL
        expect(existingSkillSuggestions).toHaveLength(2);
        expect(existingSkillSuggestions.some(s => s.keyword.toLowerCase() === 'typescript')).toBe(true);
        expect(existingSkillSuggestions.some(s => s.keyword.toLowerCase() === 'python')).toBe(true);

        // AWS and Docker should be CONTENT_GAP (priority keywords not in profile)
        expect(contentGapSuggestions).toHaveLength(2);
        expect(contentGapSuggestions.some(s => s.keyword.toLowerCase() === 'aws')).toBe(true);
        expect(contentGapSuggestions.some(s => s.keyword.toLowerCase() === 'docker')).toBe(true);
      });

      it('should generate EXISTING_SKILL for priority keyword that exists in profile', () => {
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

        // Priority keyword in profile should get EXISTING_SKILL, not CONTENT_GAP
        const graphqlSuggestion = analysis.suggestions.find(s => s.keyword.toLowerCase() === 'graphql');
        expect(graphqlSuggestion?.category).toBe(SuggestionCategory.EXISTING_SKILL);

        // Should not have CONTENT_GAP for GraphQL
        const contentGapGql = analysis.suggestions.find(s => s.keyword.toLowerCase() === 'graphql' && s.category === SuggestionCategory.CONTENT_GAP);
        expect(contentGapGql).toBeUndefined();
      });
    });

    // Task 3: Verify suggestion content and metadata
    describe('EXISTING_SKILL suggestion content and metadata', () => {
      it('should have correct title format', () => {
        const jobDescription = 'We need a developer with experience in TypeScript.';
        const userProfile: UserProfile = {
          skills: [{ name: 'TypeScript', proficiency: Proficiency.ADVANCED }],
          workHistories: [],
          projects: [],
          education: [],
          training: [],
        };

        const analysis: KeywordAnalysis = service.analyzeJobDescription(jobDescription, userProfile, library);
        const suggestion = analysis.suggestions.find(s => s.category === SuggestionCategory.EXISTING_SKILL);

        expect(suggestion).toBeDefined();
        expect(suggestion?.title).toBe('Add your existing TypeScript skill');
      });

      it('should have description mentioning keyword and profile', () => {
        const jobDescription = 'We need a developer with experience in TypeScript.';
        const userProfile: UserProfile = {
          skills: [{ name: 'TypeScript', proficiency: Proficiency.ADVANCED }],
          workHistories: [],
          projects: [],
          education: [],
          training: [],
        };

        const analysis: KeywordAnalysis = service.analyzeJobDescription(jobDescription, userProfile, library);
        const suggestion = analysis.suggestions.find(s => s.category === SuggestionCategory.EXISTING_SKILL);

        expect(suggestion).toBeDefined();
        expect(suggestion?.description).toContain('TypeScript');
        expect(suggestion?.description).toContain('profile');
      });

      it('should have UPDATE_SKILLS action type', () => {
        const jobDescription = 'We need a developer with experience in TypeScript.';
        const userProfile: UserProfile = {
          skills: [{ name: 'TypeScript', proficiency: Proficiency.ADVANCED }],
          workHistories: [],
          projects: [],
          education: [],
          training: [],
        };

        const analysis: KeywordAnalysis = service.analyzeJobDescription(jobDescription, userProfile, library);
        const suggestion = analysis.suggestions.find(s => s.category === SuggestionCategory.EXISTING_SKILL);

        expect(suggestion).toBeDefined();
        // ActionType should be UPDATE_SKILLS
        expect(suggestion?.action).toBe('UPDATE_SKILLS');
      });

      it('should have metadata with skillId', () => {
        const jobDescription = 'We need a developer with experience in TypeScript.';
        const userProfile: UserProfile = {
          skills: [{ name: 'TypeScript', proficiency: Proficiency.ADVANCED }],
          workHistories: [],
          projects: [],
          education: [],
          training: [],
        };

        const analysis: KeywordAnalysis = service.analyzeJobDescription(jobDescription, userProfile, library);
        const suggestion = analysis.suggestions.find(s => s.category === SuggestionCategory.EXISTING_SKILL);

        expect(suggestion).toBeDefined();
        expect(suggestion?.metadata).toBeDefined();
        expect(suggestion?.metadata?.skillId).toBeDefined();
      });

      it('should have unique IDs for each suggestion', () => {
        const jobDescription = 'We need a developer with experience in TypeScript, Python, React and Java.';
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

        const existingSkillSuggestions = analysis.suggestions.filter(s => s.category === SuggestionCategory.EXISTING_SKILL);

        // All IDs should be unique
        const ids = existingSkillSuggestions.map(s => s.id);
        const uniqueIds = new Set(ids);
        expect(uniqueIds.size).toBe(existingSkillSuggestions.length);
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
