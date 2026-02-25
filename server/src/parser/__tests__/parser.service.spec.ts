import { Test, TestingModule } from '@nestjs/testing';
import { ParserService } from '../parser.service';
import { BulletsService } from '../../bullets/bullets.service';
import { JobsService } from '../../jobs/jobs.service';

describe('ParserService', () => {
  let service: ParserService;
  let mockBulletsService: {
    findAll: jest.Mock;
  };
  let mockJobsService: {
    findOne: jest.Mock;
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

    mockJobsService = {
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ParserService,
        {
          provide: BulletsService,
          useValue: mockBulletsService,
        },
        {
          provide: JobsService,
          useValue: mockJobsService,
        },
      ],
    }).compile();

    service = module.get<ParserService>(ParserService);
    jest.clearAllMocks();
  });

  describe('extractKeywords', () => {
    it('should extract keywords from text', () => {
      const text = 'Built React application with TypeScript and Node.js';
      const keywords = service.extractKeywords(text);

      expect(keywords).toContain('react');
      expect(keywords).toContain('typescript');
      expect(keywords).toContain('node');
      expect(keywords).toContain('built');  // built is not in stopwords
      expect(keywords).toContain('application');  // application is not in stopwords
      expect(keywords).not.toContain('with');
    });

    it('should return empty array for empty text', () => {
      const keywords = service.extractKeywords('');
      expect(keywords).toEqual([]);
    });

    it('should return empty array for null/undefined', () => {
      expect(service.extractKeywords(null as any)).toEqual([]);
      expect(service.extractKeywords(undefined as any)).toEqual([]);
    });

    it('should remove duplicates', () => {
      const text = 'React React React TypeScript TypeScript';
      const keywords = service.extractKeywords(text);

      expect(keywords).toContain('react');
      expect(keywords).toContain('typescript');
      expect(keywords.length).toBe(2);
    });

    it('should filter out short words (less than 3 chars)', () => {
      const text = 'a an the React Node';
      const keywords = service.extractKeywords(text);

      expect(keywords).toContain('react');
      expect(keywords).toContain('node');
      expect(keywords).not.toContain('a');
      expect(keywords).not.toContain('an');
    });

    it('should remove special characters', () => {
      const text = 'React! @Node# (TypeScript)';
      const keywords = service.extractKeywords(text);

      expect(keywords).toContain('react');
      expect(keywords).toContain('node');
      expect(keywords).toContain('typescript');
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
      expect(keywords).toContain('react');
      expect(keywords).toContain('typescript');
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

  describe('analyzeJobDescription', () => {
    it('should analyze job description and calculate coverage', async () => {
      mockJobsService.findOne.mockResolvedValue(mockJob);
      mockBulletsService.findAll.mockResolvedValue([mockBullet]);

      const result = await service.analyzeJobDescription('job-123', 'user-123');

      expect(result.keywords).toContain('react');
      expect(result.keywords).toContain('typescript');
      expect(result.coverageScore).toBeGreaterThan(0);
      expect(result.matchedKeywords).toContain('react');
      expect(result.missingKeywords).toBeDefined();
      expect(result.bulletSuggestions).toBeDefined();
    });

    it('should throw error if job not found', async () => {
      mockJobsService.findOne.mockResolvedValue(null);

      await expect(
        service.analyzeJobDescription('non-existent', 'user-123'),
      ).rejects.toThrow('Job not found');
    });

    it('should calculate 100% coverage when all keywords match', async () => {
      mockJobsService.findOne.mockResolvedValue({
        ...mockJob,
        jobDescription: 'React TypeScript',
      });
      mockBulletsService.findAll.mockResolvedValue([
        { ...mockBullet, text: 'React TypeScript Node' },
      ]);

      const result = await service.analyzeJobDescription('job-123', 'user-123');

      expect(result.coverageScore).toBe(100);
    });

    it('should calculate 0% coverage when no keywords match', async () => {
      mockJobsService.findOne.mockResolvedValue({
        ...mockJob,
        jobDescription: 'Python Django SQL',
      });
      mockBulletsService.findAll.mockResolvedValue([
        { ...mockBullet, text: 'React TypeScript' },
      ]);

      const result = await service.analyzeJobDescription('job-123', 'user-123');

      expect(result.coverageScore).toBe(0);
    });

    it('should handle empty job description', async () => {
      mockJobsService.findOne.mockResolvedValue({
        ...mockJob,
        jobDescription: '',
      });
      mockBulletsService.findAll.mockResolvedValue([mockBullet]);

      const result = await service.analyzeJobDescription('job-123', 'user-123');

      expect(result.keywords).toEqual([]);
      expect(result.coverageScore).toBe(0);
    });

    it('should generate bullet suggestions for missing keywords', async () => {
      mockJobsService.findOne.mockResolvedValue({
        ...mockJob,
        jobDescription: 'React TypeScript Python Go',
      });
      mockBulletsService.findAll.mockResolvedValue([
        { ...mockBullet, text: 'React TypeScript' },
      ]);

      const result = await service.analyzeJobDescription('job-123', 'user-123');

      expect(result.bulletSuggestions.length).toBeGreaterThan(0);
      expect(result.bulletSuggestions[0]).toContain('python');
    });
  });
});
