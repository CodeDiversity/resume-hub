import { Test, TestingModule } from '@nestjs/testing';
import { ParserService } from '../parser.service';
import { BulletsService } from '../../bullets/bullets.service';
import { PrismaService } from '../../prisma/prisma.service';
import { KeywordMatch, UserProfile, Proficiency } from '../types';

describe('ParserService', () => {
  let service: ParserService;
  let mockBulletsService: {
    findAll: jest.Mock;
  };
  let mockPrismaJob: {
    findFirst: jest.Mock;
  };

  const mockBullet = {
    id: 'bullet-1',
    text: 'Built React application with TypeScript',
    strength: 4,
    userId: 'user-123',
    tags: [{ id: 'tag-1', name: 'React' }],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockJob = {
    id: 'job-123',
    company: 'Tech Corp',
    title: 'Software Engineer',
    location: 'San Francisco',
    remoteStatus: 'REMOTE' as const,
    jobDescription: `We are looking for a React developer to build modern web applications.

• Managed a team of 5 developers
• Built React application with TypeScript
• Improved performance by 50%
• Designed scalable architecture`,
    jobUrl: 'https://example.com/job',
    dateFound: new Date(),
    userId: 'user-123',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    mockBulletsService = {
      findAll: jest.fn(),
    };

    mockPrismaJob = {
      findFirst: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ParserService,
        {
          provide: BulletsService,
          useValue: mockBulletsService,
        },
        {
          provide: PrismaService,
          useValue: {
            job: mockPrismaJob,
          },
        },
      ],
    }).compile();

    service = module.get<ParserService>(ParserService);
    jest.clearAllMocks();
  });

  describe('extractKeywords', () => {
    it('should extract keywords from taxonomy case-insensitively', () => {
      const text = 'Built React application with TypeScript and Node.js';
      const matches = service.extractKeywords(text);

      const texts = matches.map(m => m.text);
      expect(texts).toContain('React');
      expect(texts).toContain('TypeScript');
      expect(texts).toContain('Node.js');
      
      const canonicals = matches.map(m => m.canonicalId);
      expect(canonicals).toContain('React');
      expect(canonicals).toContain('TypeScript');
      expect(canonicals).toContain('Node.js');
    });

    it('should use longest-match-first strategy', () => {
      const text = 'Experience with React Native and React';
      const matches = service.extractKeywords(text);

      const texts = matches.map(m => m.text);
      expect(texts).toContain('React Native');
      expect(texts).toContain('React');
      
      // Ensure "React Native" is matched as one token, and "React" doesn't double-match inside it
      expect(matches.find(m => m.text === 'React Native')).toBeDefined();
      expect(matches.filter(m => m.text === 'React').length).toBe(1);
    });

    it('should map aliases to canonical IDs', () => {
      const text = 'Strong JS and Typescript skills';
      const matches = service.extractKeywords(text);

      const jsMatch = matches.find(m => m.text === 'JS');
      expect(jsMatch).toBeDefined();
      expect(jsMatch?.canonicalId).toBe('JavaScript');

      const tsMatch = matches.find(m => m.text === 'Typescript');
      expect(tsMatch).toBeDefined();
      expect(tsMatch?.canonicalId).toBe('TypeScript');
    });

    it('should handle special characters', () => {
      const text = 'Skills: C++, .NET, and Node.js';
      const matches = service.extractKeywords(text);

      expect(matches.find(m => m.text === 'C++')).toBeDefined();
      expect(matches.find(m => m.text === '.NET')).toBeDefined();
      expect(matches.find(m => m.text === 'Node.js')).toBeDefined();
    });

    it('should return empty array for empty text', () => {
      const matches = service.extractKeywords('');
      expect(matches).toEqual([]);
    });

    it('should return KeywordMatch objects with correct offsets', () => {
      const text = 'React and Node.js';
      const matches = service.extractKeywords(text);

      const reactMatch = matches.find(m => m.text === 'React');
      expect(reactMatch).toEqual(expect.objectContaining({
        text: 'React',
        startIndex: 0,
        length: 5,
        category: 'TECHNICAL',
        canonicalId: 'React'
      }));

      const nodeMatch = matches.find(m => m.text === 'Node.js');
      expect(nodeMatch).toEqual(expect.objectContaining({
        text: 'Node.js',
        startIndex: 10,
        length: 7,
        category: 'TECHNICAL',
        canonicalId: 'Node.js'
      }));
    });
  });

  describe('extractResponsibilities', () => {
    it('should extract responsibilities from job description', () => {
      const text = `We are looking for a developer.

• Managed a team of 5 developers
• Built React application
• Improved performance by 50%`;

      const responsibilities = service.extractResponsibilities(text);

      expect(responsibilities).toContain('Managed a team of 5 developers');
      expect(responsibilities).toContain('Built React application');
    });

    it('should return empty array for empty text', () => {
      const responsibilities = service.extractResponsibilities('');
      expect(responsibilities).toEqual([]);
    });

    it('should filter out headers (lines ending with colon)', () => {
      const text = `Requirements:
• Managed a team
• Built React app`;

      const responsibilities = service.extractResponsibilities(text);

      expect(responsibilities).not.toContain('Requirements:');
    });
  });

  describe('extractBulletKeywords', () => {
    it('should extract keywords from user bullets', async () => {
      mockBulletsService.findAll.mockResolvedValue([mockBullet]);

      const keywords = await service.extractBulletKeywords('user-123');

      expect(mockBulletsService.findAll).toHaveBeenCalledWith('user-123');
      expect(keywords).toContain('React');
      expect(keywords).toContain('TypeScript');
    });

    it('should return empty array if user has no bullets', async () => {
      mockBulletsService.findAll.mockResolvedValue([]);

      const keywords = await service.extractBulletKeywords('user-123');

      expect(keywords).toEqual([]);
    });

    it('should deduplicate keywords from multiple bullets', async () => {
      const bullets = [
        { ...mockBullet, text: 'Built React app' },
        { ...mockBullet, id: 'bullet-2', text: 'Used React and TypeScript' },
      ];
      mockBulletsService.findAll.mockResolvedValue(bullets);

      const keywords = await service.extractBulletKeywords('user-123');

      // Should have unique keywords only - expect 5 unique: built, react, app, used, typescript
      const uniqueKeywords = [...new Set(keywords)];
      expect(uniqueKeywords.length).toBe(keywords.length);
    });
  });

  describe('mapProfileToKeywords', () => {
    const mockProfile: UserProfile = {
      workHistories: [
        { title: 'Senior Dev', company: 'Big Corp', description: 'Used React and Node.js' }
      ],
      projects: [
        { name: 'Side Project', description: 'Built with TypeScript', highlights: [] }
      ],
      skills: [
        { name: 'React', proficiency: Proficiency.EXPERT },
        { name: 'Python', proficiency: Proficiency.BEGINNER }
      ],
      education: [],
      training: []
    };

    it('should implement max pooling for scores', () => {
      const keywords = service.mapProfileToKeywords(mockProfile);
      
      // React is in WorkHistory (1.0) and Skills (0.5 * 1.0 = 0.5)
      // Max score should be 1.0
      expect(keywords.get('React')?.maxScore).toBe(1.0);
      expect(keywords.get('React')?.provenance).toHaveLength(2);
    });

    it('should apply proficiency factors for skills', () => {
      const keywords = service.mapProfileToKeywords(mockProfile);
      
      // Python is Skill only (0.5 * 0.4 = 0.2)
      expect(keywords.get('Python')?.maxScore).toBeCloseTo(0.2);
    });

    it('should include provenance for all sources', () => {
      const keywords = service.mapProfileToKeywords(mockProfile);
      
      const tsMatch = keywords.get('TypeScript');
      expect(tsMatch?.provenance[0]).toEqual({
        source: 'Project',
        detail: 'Side Project'
      });
    });
  });

  describe('analyzeJobDescription (New)', () => {
    const mockProfile: UserProfile = {
      workHistories: [
        { title: 'Dev', company: 'A', description: 'React expert' }
      ],
      projects: [],
      skills: [
        { name: 'React', proficiency: Proficiency.EXPERT },
        { name: 'TypeScript', proficiency: Proficiency.ADVANCED }
      ],
      education: [],
      training: []
    };

    it('should calculate weighted score correctly', () => {
      const jd = 'Looking for React, TypeScript, and Python';
      // React: max(1.0, 0.5*1.0) = 1.0
      // TypeScript: max(0.5*0.8) = 0.4
      // Python: 0.0
      // Total: (1.0 + 0.4 + 0.0) / 3 * 100 = 46.66...
      
      const result = service.analyzeJobDescription(jd, mockProfile);
      
      expect(result.score).toBe(33);
      expect(result.matched).toHaveLength(1);
      expect(result.missing).toHaveLength(2);
      expect(result.missing.map(m => m.canonicalId)).toContain('Python');
      expect(result.missing.map(m => m.canonicalId)).toContain('TypeScript');
    });

    it('should detect priority keywords (frequency > 1)', () => {
      const jd = 'React is great. We love React. Also need Node.js.';
      const result = service.analyzeJobDescription(jd, mockProfile);
      
      const reactMatch = result.matched.find(m => m.canonicalId === 'React');
      expect(reactMatch?.isPriority).toBe(true);
      
      const nodeMissing = result.missing.find(m => m.canonicalId === 'Node.js');
      expect(nodeMissing?.isPriority).toBe(false);
    });

    it('should generate a summary sentence', () => {
      const jd = 'React developer needed';
      const result = service.analyzeJobDescription(jd, mockProfile);
      
      expect(typeof result.summary).toBe('string');
      expect(result.summary.length).toBeGreaterThan(0);
    });
  });
});
