import { Test, TestingModule } from '@nestjs/testing';
import { ParserEngineService } from '../parser-engine.service';
import { UserProfile, BulletLibrary, Proficiency } from '../types';

describe('ParserEngineService - analyzeJobDescription', () => {
  let service: ParserEngineService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ParserEngineService],
    }).compile();

    service = module.get<ParserEngineService>(ParserEngineService);
  });

  describe('empty job description handling', () => {
    it('should return zero score and prompt message for empty job description', () => {
      // Arrange
      const profile: UserProfile = {
        workHistories: [{ title: 'Engineer', company: 'Corp', description: 'Worked on React', bullets: [] }],
        projects: [],
        skills: [{ name: 'React', proficiency: Proficiency.EXPERT }],
        education: [],
        training: [],
      };

      // Act
      const result = service.analyzeJobDescription('', profile);

      // Assert
      expect(result.score).toBe(0);
      expect(result.summary).toBe('Please provide a job description to begin the analysis.');
      expect(result.matched).toEqual([]);
      expect(result.missing).toEqual([]);
      expect(result.suggestions).toEqual([]);
      expect(result.breakdown).toEqual([]);
      expect(result.keywords).toEqual([]);
    });

    it('should return zero score and prompt message for null job description', () => {
      // Arrange
      const profile: UserProfile = {
        workHistories: [],
        projects: [],
        skills: [],
        education: [],
        training: [],
      };

      // Act
      const result = service.analyzeJobDescription(null as unknown as string, profile);

      // Assert
      expect(result.score).toBe(0);
      expect(result.summary).toBe('Please provide a job description to begin the analysis.');
    });
  });

  describe('job description analysis with profile', () => {
    it('should return analysis result with all required properties', () => {
      // Arrange
      const profile: UserProfile = {
        workHistories: [
          {
            title: 'Software Engineer',
            company: 'Tech Corp',
            description: 'Developed React applications using TypeScript',
            bullets: [{ text: 'Built React app' }],
          },
        ],
        projects: [{ name: 'My Project', description: 'Built with TypeScript', highlights: [] }],
        skills: [
          { name: 'React', proficiency: Proficiency.EXPERT },
          { name: 'TypeScript', proficiency: Proficiency.ADVANCED },
        ],
        education: [{ degree: 'BS', fieldOfStudy: 'Computer Science', institution: 'MIT', description: null }],
        training: [],
      };

      const jobDescription = 'We are looking for a React developer with TypeScript experience to build modern web applications.';

      // Act
      const result = service.analyzeJobDescription(jobDescription, profile);

      // Assert - verify all properties exist
      expect(result).toHaveProperty('score');
      expect(result).toHaveProperty('summary');
      expect(result).toHaveProperty('matched');
      expect(result).toHaveProperty('missing');
      expect(result).toHaveProperty('suggestions');
      expect(result).toHaveProperty('breakdown');
      expect(result).toHaveProperty('keywords');
      expect(Array.isArray(result.matched)).toBe(true);
      expect(Array.isArray(result.missing)).toBe(true);
      expect(Array.isArray(result.suggestions)).toBe(true);
      expect(Array.isArray(result.breakdown)).toBe(true);
      expect(Array.isArray(result.keywords)).toBe(true);
    });

    it('should match keywords that exist in user profile', () => {
      // Arrange
      const profile: UserProfile = {
        workHistories: [
          {
            title: 'Frontend Developer',
            company: 'Web Corp',
            description: 'Worked extensively with React and TypeScript',
            bullets: [],
          },
        ],
        projects: [],
        skills: [
          { name: 'React', proficiency: Proficiency.EXPERT },
          { name: 'TypeScript', proficiency: Proficiency.ADVANCED },
        ],
        education: [],
        training: [],
      };

      const jobDescription = 'Need React developer with TypeScript skills';

      // Act
      const result = service.analyzeJobDescription(jobDescription, profile);

      // Assert - should have matched keywords
      expect(result.matched.length).toBeGreaterThan(0);
      const matchedIds = result.matched.map(m => m.canonicalId);
      expect(matchedIds).toContain('React');
    });

    it('should identify missing keywords not in user profile', () => {
      // Arrange
      const profile: UserProfile = {
        workHistories: [
          {
            title: 'Developer',
            company: 'Corp',
            description: 'Some generic description',
            bullets: [],
          },
        ],
        projects: [],
        skills: [{ name: 'React', proficiency: Proficiency.EXPERT }],
        education: [],
        training: [],
      };

      // Job description requires Python and AWS which are not in profile
      const jobDescription = 'Looking for Python developer with AWS experience and React skills';

      // Act
      const result = service.analyzeJobDescription(jobDescription, profile);

      // Assert - should have missing keywords
      expect(result.missing.length).toBeGreaterThan(0);
      const missingIds = result.missing.map(m => m.canonicalId);
      expect(missingIds).toContain('Python');
      expect(missingIds).toContain('AWS');
    });

    it('should accept optional bullet library parameter', () => {
      // Arrange
      const profile: UserProfile = {
        workHistories: [],
        projects: [],
        skills: [],
        education: [],
        training: [],
      };

      const library: BulletLibrary = {
        bullets: [
          { id: 'bullet-1', text: 'Built React application' },
          { id: 'bullet-2', text: 'Implemented TypeScript features' },
        ],
      };

      const jobDescription = 'Need React developer';

      // Act
      const result = service.analyzeJobDescription(jobDescription, profile, library);

      // Assert - should still return valid result
      expect(result).toHaveProperty('score');
      expect(result).toHaveProperty('matched');
      expect(result).toHaveProperty('missing');
    });
  });

  describe('keyword extraction', () => {
    it('should extract keywords from job description', () => {
      // Arrange
      const profile: UserProfile = {
        workHistories: [],
        projects: [],
        skills: [],
        education: [],
        training: [],
      };

      const jobDescription = 'React TypeScript Node.js Python AWS';

      // Act
      const result = service.analyzeJobDescription(jobDescription, profile);

      // Assert
      expect(result.keywords.length).toBeGreaterThan(0);
    });
  });
});
