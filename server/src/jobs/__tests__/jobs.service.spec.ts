import { Test, TestingModule } from '@nestjs/testing';
import { JobsService } from '../jobs.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateJobDto } from '../dto/create-job.dto';
import { UpdateJobDto } from '../dto/update-job.dto';
import { ParserService } from '../../parser/parser.service';

describe('JobsService', () => {
  let service: JobsService;
  let mockPrismaJob: {
    create: jest.Mock;
    findMany: jest.Mock;
    findFirst: jest.Mock;
    update: jest.Mock;
    delete: jest.Mock;
  };
  let mockPrismaWorkHistory: { findMany: jest.Mock };
  let mockPrismaProject: { findMany: jest.Mock };
  let mockPrismaSkill: { findMany: jest.Mock };
  let mockPrismaEducation: { findMany: jest.Mock };
  let mockPrismaTraining: { findMany: jest.Mock };
  let mockPrismaBullet: { findMany: jest.Mock };
  let mockParserService: {
    extractKeywords: jest.Mock;
    analyzeJobDescription: jest.Mock;
  };

  const mockJob = {
    id: 'job-123',
    company: 'Tech Corp',
    title: 'Software Engineer',
    location: 'San Francisco',
    remoteStatus: 'REMOTE',
    jobDescription: 'Looking for a React developer',
    jobUrl: 'https://example.com/job',
    dateFound: new Date('2024-01-01'),
    userId: 'user-123',
    createdAt: new Date(),
    updatedAt: new Date(),
    keywords: [],
  };

  const createJobDto: CreateJobDto = {
    company: 'Tech Corp',
    title: 'Software Engineer',
    location: 'San Francisco',
    remoteStatus: 'REMOTE',
    jobDescription: 'Looking for a React developer',
    jobUrl: 'https://example.com/job',
  };

  const updateJobDto: UpdateJobDto = {
    company: 'Updated Corp',
    title: 'Senior Software Engineer',
  };

  beforeEach(async () => {
    mockPrismaJob = {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    mockParserService = {
      extractKeywords: jest.fn(),
      analyzeJobDescription: jest.fn(),
    };
    mockPrismaWorkHistory = { findMany: jest.fn() };
    mockPrismaProject = { findMany: jest.fn() };
    mockPrismaSkill = { findMany: jest.fn() };
    mockPrismaEducation = { findMany: jest.fn() };
    mockPrismaTraining = { findMany: jest.fn() };
    mockPrismaBullet = { findMany: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JobsService,
        {
          provide: PrismaService,
          useValue: {
            job: mockPrismaJob,
            workHistory: mockPrismaWorkHistory,
            project: mockPrismaProject,
            skill: mockPrismaSkill,
            education: mockPrismaEducation,
            training: mockPrismaTraining,
            bullet: mockPrismaBullet,
          },
        },
        {
          provide: ParserService,
          useValue: mockParserService,
        },
      ],
    }).compile();

    service = module.get<JobsService>(JobsService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new job and extract keywords', async () => {
      const keywords = [{ text: 'React', category: 'TECHNICAL', startIndex: 13, length: 5, canonicalId: 'React' }];
      mockParserService.extractKeywords.mockReturnValue(keywords);
      mockPrismaJob.create.mockResolvedValue({ ...mockJob, keywords });

      const result = await service.create('user-123', createJobDto);

      expect(result.keywords).toEqual(keywords);
      expect(mockParserService.extractKeywords).toHaveBeenCalledWith(createJobDto.jobDescription);
      expect(mockPrismaJob.create).toHaveBeenCalledWith({
        data: {
          ...createJobDto,
          userId: 'user-123',
          keywords: keywords,
          dateFound: expect.any(Date),
        },
      });
    });

    it('should use current date when dateFound is not provided', async () => {
      mockParserService.extractKeywords.mockReturnValue([]);
      mockPrismaJob.create.mockResolvedValue(mockJob);

      await service.create('user-123', { company: 'Test', title: 'Dev' });

      const call = mockPrismaJob.create.mock.calls[0][0];
      expect(call.data.dateFound).toBeInstanceOf(Date);
    });
  });

  describe('findAll', () => {
    it('should return all jobs for a user', async () => {
      const jobs = [mockJob];
      mockPrismaJob.findMany.mockResolvedValue(jobs);

      const result = await service.findAll('user-123');

      expect(result).toEqual(jobs);
      expect(mockPrismaJob.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        orderBy: { dateFound: 'desc' },
      });
    });

    it('should return empty array if no jobs exist', async () => {
      mockPrismaJob.findMany.mockResolvedValue([]);

      const result = await service.findAll('user-123');

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a job if it belongs to the user', async () => {
      mockPrismaJob.findFirst.mockResolvedValue(mockJob);

      const result = await service.findOne('job-123', 'user-123');

      expect(result).toEqual(mockJob);
      expect(mockPrismaJob.findFirst).toHaveBeenCalledWith({
        where: { id: 'job-123', userId: 'user-123' },
      });
    });

    it('should return null if job does not belong to user', async () => {
      mockPrismaJob.findFirst.mockResolvedValue(null);

      const result = await service.findOne('job-123', 'other-user');

      expect(result).toBeNull();
    });

    it('should return null if job does not exist', async () => {
      mockPrismaJob.findFirst.mockResolvedValue(null);

      const result = await service.findOne('non-existent', 'user-123');

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update a job and re-extract keywords if jobDescription changed', async () => {
      const updatedDto = { ...updateJobDto, jobDescription: 'New description with Node.js' };
      const keywords = [{ text: 'Node.js', category: 'TECHNICAL', startIndex: 21, length: 7, canonicalId: 'Node.js' }];
      const updatedJob = { ...mockJob, ...updatedDto, keywords };
      
      mockPrismaJob.findFirst.mockResolvedValue(mockJob);
      mockParserService.extractKeywords.mockReturnValue(keywords);
      mockPrismaJob.update.mockResolvedValue(updatedJob);

      const result = await service.update('job-123', 'user-123', updatedDto);

      expect(result.keywords).toEqual(keywords);
      expect(mockParserService.extractKeywords).toHaveBeenCalledWith(updatedDto.jobDescription);
      expect(mockPrismaJob.update).toHaveBeenCalledWith({
        where: { id: 'job-123', userId: 'user-123' },
        data: expect.objectContaining({
          ...updateJobDto,
          jobDescription: updatedDto.jobDescription,
          keywords: keywords,
        }),
      });
    });

    it('should return null if job does not belong to user', async () => {
      mockPrismaJob.findFirst.mockResolvedValue(null);

      const result = await service.update('job-123', 'other-user', updateJobDto);

      expect(result).toBeNull();
      expect(mockPrismaJob.update).not.toHaveBeenCalled();
    });

    it('should convert dateFound string to Date', async () => {
      const updatedJob = { ...mockJob, dateFound: new Date('2024-06-01') };
      mockPrismaJob.findFirst.mockResolvedValue(mockJob);
      mockPrismaJob.update.mockResolvedValue(updatedJob);

      await service.update('job-123', 'user-123', { dateFound: '2024-06-01' });

      const call = mockPrismaJob.update.mock.calls[0][0];
      expect(call.data.dateFound).toBeInstanceOf(Date);
    });
  });

  describe('remove', () => {
    it('should delete a job if it belongs to the user', async () => {
      mockPrismaJob.findFirst.mockResolvedValue(mockJob);
      mockPrismaJob.delete.mockResolvedValue(mockJob);

      const result = await service.remove('job-123', 'user-123');

      expect(result).toEqual(mockJob);
      expect(mockPrismaJob.delete).toHaveBeenCalledWith({ where: { id: 'job-123', userId: 'user-123' } });
    });

    it('should return null if job does not belong to user', async () => {
      mockPrismaJob.findFirst.mockResolvedValue(null);

      const result = await service.remove('job-123', 'other-user');

      expect(result).toBeNull();
      expect(mockPrismaJob.delete).not.toHaveBeenCalled();
    });

    it('should return null if job does not exist', async () => {
      mockPrismaJob.findFirst.mockResolvedValue(null);

      const result = await service.remove('non-existent', 'user-123');

      expect(result).toBeNull();
    });
  });

  describe('analyzeJob', () => {
    it('should return null if the job does not exist', async () => {
      mockPrismaJob.findFirst.mockResolvedValue(null);

      const result = await service.analyzeJob('missing-job', 'user-123');

      expect(result).toBeNull();
      expect(mockParserService.analyzeJobDescription).not.toHaveBeenCalled();
    });

    it('should return null if the job description is missing', async () => {
      mockPrismaJob.findFirst.mockResolvedValue({ ...mockJob, jobDescription: null });

      const result = await service.analyzeJob('job-123', 'user-123');

      expect(result).toBeNull();
      expect(mockParserService.analyzeJobDescription).not.toHaveBeenCalled();
    });

    it('should return enriched parser analysis unchanged', async () => {
      mockPrismaJob.findFirst.mockResolvedValue(mockJob);
      mockPrismaWorkHistory.findMany.mockResolvedValue([
        { title: 'Engineer', company: 'Acme', description: 'Built APIs' },
      ]);
      mockPrismaProject.findMany.mockResolvedValue([
        { name: 'Resume Hub', description: 'Matching app', highlights: ['NLP scoring'] },
      ]);
      mockPrismaSkill.findMany.mockResolvedValue([{ name: 'TypeScript', proficiency: 'ADVANCED' }]);
      mockPrismaEducation.findMany.mockResolvedValue([
        { degree: 'BS', fieldOfStudy: 'CS', institution: 'Uni', description: null },
      ]);
      mockPrismaTraining.findMany.mockResolvedValue([
        { courseName: 'System Design', provider: 'Acme', description: null },
      ]);
      mockPrismaBullet.findMany.mockResolvedValue([{ id: 'bullet-1', text: 'Scaled services by 40%' }]);

      const enrichedAnalysis = {
        score: 84,
        summary: 'Strong match with a few skill gaps.',
        matched: [
          {
            canonicalId: 'typescript',
            score: 32,
            isPriority: true,
            category: 'TECHNICAL',
            matchType: 'expanded',
            rationale: 'TypeScript appears in multiple profile sources.',
            sourceTerms: ['TypeScript', 'TS'],
            scoreFactors: [
              {
                kind: 'priority',
                label: 'Priority requirement',
                weight: 1.2,
                rationale: 'Marked as required in job posting.',
              },
            ],
            provenance: [{ source: 'Skill', detail: 'TypeScript' }],
          },
        ],
        missing: [
          {
            canonicalId: 'kafka',
            isPriority: false,
            category: 'TOOL',
            gapType: 'direct_missing',
            rationale: 'No direct evidence in profile.',
            sourceTerms: ['Kafka'],
            scoreFactors: [],
          },
        ],
        suggestions: [
          {
            id: 's-1',
            keyword: 'kafka',
            category: 'CONTENT_GAP',
            action: 'CREATE_CONTENT',
            title: 'Add Kafka experience',
            description: 'Highlight streaming project details.',
            metadata: { contentHint: 'Describe a pub/sub workflow', keyword: 'kafka', category: 'TOOL' },
          },
        ],
        breakdown: [
          {
            id: 'matched-core',
            title: 'Matched Core Requirements',
            kind: 'matched',
            items: [
              {
                canonicalId: 'typescript',
                category: 'TECHNICAL',
                title: 'TypeScript',
                matchType: 'expanded',
                scoreContribution: 32,
                rationale: 'Profile demonstrates TypeScript depth.',
                sourceTerms: ['TypeScript'],
                scoreFactors: [
                  {
                    kind: 'expanded',
                    label: 'Alias match',
                    weight: 1,
                    rationale: 'Matched via normalized synonym.',
                  },
                ],
                evidence: [
                  {
                    type: 'expanded',
                    sourceTerm: 'TypeScript',
                    matchedTerm: 'TS',
                    canonicalId: 'typescript',
                    rationale: 'Alias relation from taxonomy.',
                    weight: 1,
                  },
                ],
              },
            ],
          },
        ],
      };

      mockParserService.analyzeJobDescription.mockReturnValue(enrichedAnalysis);

      const result = await service.analyzeJob('job-123', 'user-123');

      expect(result).toBe(enrichedAnalysis);
      expect(mockParserService.analyzeJobDescription).toHaveBeenCalledWith(
        mockJob.jobDescription,
        {
          workHistories: [{ title: 'Engineer', company: 'Acme', description: 'Built APIs' }],
          projects: [{ name: 'Resume Hub', description: 'Matching app', highlights: ['NLP scoring'] }],
          skills: [{ name: 'TypeScript', proficiency: 'ADVANCED' }],
          education: [{ degree: 'BS', fieldOfStudy: 'CS', institution: 'Uni', description: null }],
          training: [{ courseName: 'System Design', provider: 'Acme', description: null }],
        },
        {
          bullets: [{ id: 'bullet-1', text: 'Scaled services by 40%' }],
        },
      );
    });
  });
});
