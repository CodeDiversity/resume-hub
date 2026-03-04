import { Test, TestingModule } from '@nestjs/testing';
import { ParserService } from './parser.service';
import { BulletsService } from '../bullets/bullets.service';
import { PrismaService } from '../prisma/prisma.service';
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
  });
});
