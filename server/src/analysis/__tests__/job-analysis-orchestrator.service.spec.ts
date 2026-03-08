import { Test, TestingModule } from '@nestjs/testing';
import { JobAnalysisOrchestratorService } from '../job-analysis-orchestrator.service';
import { PrismaService } from '../../prisma/prisma.service';
import { BulletsService } from '../../bullets/bullets.service';
import { ParserEngineService } from '../../parser/parser-engine.service';
import { KeywordAnalysis } from '../../parser/types';

describe('JobAnalysisOrchestratorService', () => {
  let service: JobAnalysisOrchestratorService;
  let mockPrisma: {
    job: {
      findFirst: jest.MockedFunction<any>;
    };
    workHistory: {
      findMany: jest.MockedFunction<any>;
    };
    project: {
      findMany: jest.MockedFunction<any>;
    };
    skill: {
      findMany: jest.MockedFunction<any>;
    };
    education: {
      findMany: jest.MockedFunction<any>;
    };
    training: {
      findMany: jest.MockedFunction<any>;
    };
  };
  let mockBulletsService: {
    findAll: jest.MockedFunction<any>;
  };
  let mockParserEngineService: {
    analyzeJobDescription: jest.MockedFunction<any>;
  };

  const mockUserProfile = {
    workHistories: [
      { title: 'Software Engineer', company: 'Tech Corp', description: 'Built web apps', bullets: [] },
    ],
    projects: [{ name: 'My App', description: 'A cool app', highlights: [] }],
    skills: [{ name: 'React', proficiency: 'EXPERT' as const }],
    education: [{ degree: 'BS', fieldOfStudy: 'CS', institution: 'MIT', description: null }],
    training: [{ courseName: 'React Course', provider: 'Udemy', description: null }],
  };

  const mockBullet = { id: 'bullet-1', text: 'Built React application' };

  beforeEach(async () => {
    mockPrisma = {
      job: {
        findFirst: jest.fn(),
      },
      workHistory: {
        findMany: jest.fn(),
      },
      project: {
        findMany: jest.fn(),
      },
      skill: {
        findMany: jest.fn(),
      },
      education: {
        findMany: jest.fn(),
      },
      training: {
        findMany: jest.fn(),
      },
    };

    mockBulletsService = {
      findAll: jest.fn(),
    };

    mockParserEngineService = {
      analyzeJobDescription: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JobAnalysisOrchestratorService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
        {
          provide: BulletsService,
          useValue: mockBulletsService,
        },
        {
          provide: ParserEngineService,
          useValue: mockParserEngineService,
        },
      ],
    }).compile();

    service = module.get<JobAnalysisOrchestratorService>(JobAnalysisOrchestratorService);
  });

  describe('analyzeSavedJobDescription', () => {
    it('should return null when job is not found', async () => {
      // Arrange
      mockPrisma.job.findFirst.mockResolvedValue(null);

      // Act
      const result = await service.analyzeSavedJobDescription('nonexistent-job', 'user-123');

      // Assert
      expect(result).toBeNull();
      expect(mockPrisma.job.findFirst).toHaveBeenCalledWith({
        where: { id: 'nonexistent-job', userId: 'user-123' },
      });
    });

    it('should return null when job has no description', async () => {
      // Arrange
      mockPrisma.job.findFirst.mockResolvedValue({
        id: 'job-123',
        userId: 'user-123',
        jobDescription: null,
        title: 'Software Engineer',
        company: 'Tech Corp',
      });

      // Act
      const result = await service.analyzeSavedJobDescription('job-123', 'user-123');

      // Assert
      expect(result).toBeNull();
    });

    it('should return null when job has empty description', async () => {
      // Arrange
      mockPrisma.job.findFirst.mockResolvedValue({
        id: 'job-123',
        userId: 'user-123',
        jobDescription: '',
        title: 'Software Engineer',
        company: 'Tech Corp',
      });

      // Act
      const result = await service.analyzeSavedJobDescription('job-123', 'user-123');

      // Assert
      expect(result).toBeNull();
    });

    it('should successfully load job and run analysis when job has description', async () => {
      // Arrange
      const mockJob = {
        id: 'job-123',
        userId: 'user-123',
        jobDescription: 'We need a React developer with TypeScript experience',
        title: 'Software Engineer',
        company: 'Tech Corp',
      };

      const mockAnalysisResult: KeywordAnalysis = {
        score: 75,
        summary: 'Good match',
        matched: [],
        missing: [],
        suggestions: [],
        breakdown: [],
        keywords: [],
      };

      mockPrisma.job.findFirst.mockResolvedValue(mockJob);
      mockPrisma.workHistory.findMany.mockResolvedValue(mockUserProfile.workHistories);
      mockPrisma.project.findMany.mockResolvedValue(mockUserProfile.projects);
      mockPrisma.skill.findMany.mockResolvedValue(mockUserProfile.skills);
      mockPrisma.education.findMany.mockResolvedValue(mockUserProfile.education);
      mockPrisma.training.findMany.mockResolvedValue(mockUserProfile.training);
      mockBulletsService.findAll.mockResolvedValue([mockBullet]);
      mockParserEngineService.analyzeJobDescription.mockReturnValue(mockAnalysisResult);

      // Act
      const result = await service.analyzeSavedJobDescription('job-123', 'user-123');

      // Assert
      expect(result).toEqual(mockAnalysisResult);
      expect(mockParserEngineService.analyzeJobDescription).toHaveBeenCalledWith(
        mockJob.jobDescription,
        expect.objectContaining({
          workHistories: mockUserProfile.workHistories,
          projects: mockUserProfile.projects,
          skills: mockUserProfile.skills,
          education: mockUserProfile.education,
          training: mockUserProfile.training,
        }),
        expect.objectContaining({
          bullets: [{ id: 'bullet-1', text: 'Built React application' }],
        }),
      );
    });

    it('should fetch user profile data in parallel', async () => {
      // Arrange
      const mockJob = {
        id: 'job-123',
        userId: 'user-123',
        jobDescription: 'We need a React developer',
        title: 'Software Engineer',
        company: 'Tech Corp',
      };

      const mockAnalysisResult: KeywordAnalysis = {
        score: 50,
        summary: 'Analysis complete',
        matched: [],
        missing: [],
        suggestions: [],
        breakdown: [],
        keywords: [],
      };

      mockPrisma.job.findFirst.mockResolvedValue(mockJob);
      mockPrisma.workHistory.findMany.mockResolvedValue([]);
      mockPrisma.project.findMany.mockResolvedValue([]);
      mockPrisma.skill.findMany.mockResolvedValue([]);
      mockPrisma.education.findMany.mockResolvedValue([]);
      mockPrisma.training.findMany.mockResolvedValue([]);
      mockBulletsService.findAll.mockResolvedValue([]);
      mockParserEngineService.analyzeJobDescription.mockReturnValue(mockAnalysisResult);

      // Act
      await service.analyzeSavedJobDescription('job-123', 'user-123');

      // Assert - verify all calls were made (parallel execution)
      expect(mockPrisma.workHistory.findMany).toHaveBeenCalledWith({ where: { userId: 'user-123' }, include: { bullets: true } });
      expect(mockPrisma.project.findMany).toHaveBeenCalledWith({ where: { userId: 'user-123' } });
      expect(mockPrisma.skill.findMany).toHaveBeenCalledWith({ where: { userId: 'user-123' } });
      expect(mockPrisma.education.findMany).toHaveBeenCalledWith({ where: { userId: 'user-123' } });
      expect(mockPrisma.training.findMany).toHaveBeenCalledWith({ where: { userId: 'user-123' } });
      expect(mockBulletsService.findAll).toHaveBeenCalledWith('user-123');
    });
  });
});
