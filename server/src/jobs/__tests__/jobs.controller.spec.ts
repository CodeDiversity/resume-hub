import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JobsController } from '../jobs.controller';
import { JobsService } from '../jobs.service';
import { JobAnalysisSchema } from '@shared/analysis.schema';

describe('JobsController', () => {
  let controller: JobsController;
  let jobsService: {
    analyzeJob: jest.Mock;
  };

  const canonicalAnalysis = {
    score: 78,
    summary: 'Good match with one technical gap.',
    matched: [
      {
        canonicalId: 'TypeScript',
        score: 1,
        isPriority: true,
        category: 'TECHNICAL',
        provenance: [{ source: 'Skill', detail: 'TypeScript' }],
      },
    ],
    missing: [
      {
        canonicalId: 'Kafka',
        isPriority: true,
        category: 'TECHNICAL',
      },
    ],
    suggestions: [
      {
        id: 's-1',
        keyword: 'Kafka',
        category: 'CONTENT_GAP',
        action: 'CREATE_CONTENT',
        title: 'Add Kafka experience',
        description: 'Show Kafka impact in a project bullet.',
        metadata: {},
      },
    ],
    breakdown: [],
    keywords: [],
  };

  beforeEach(async () => {
    jobsService = {
      analyzeJob: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [JobsController],
      providers: [
        {
          provide: JobsService,
          useValue: jobsService,
        },
        {
          provide: ConfigService,
          useValue: { get: jest.fn().mockReturnValue('true') },
        },
      ],
    }).compile();

    controller = module.get<JobsController>(JobsController);
  });

  it('delegates GET /jobs/:id/analysis to the saved-job orchestrator path', async () => {
    jobsService.analyzeJob.mockResolvedValue(canonicalAnalysis);

    const req = { user: { id: 'user-123' } };
    const result = await controller.analyze(req, 'job-456');

    expect(result).toEqual(canonicalAnalysis);
    expect(JobAnalysisSchema.parse(result)).toEqual(canonicalAnalysis);
    expect(jobsService.analyzeJob).toHaveBeenCalledWith('job-456', 'user-123');
  });

  it('returns stable canonical analysis payload on repeated GET calls for the same job', async () => {
    jobsService.analyzeJob.mockResolvedValue(canonicalAnalysis);

    const req = { user: { id: 'user-123' } };
    const first = await controller.analyze(req, 'job-456');
    const second = await controller.analyze(req, 'job-456');

    expect(JobAnalysisSchema.parse(first)).toEqual(canonicalAnalysis);
    expect(JobAnalysisSchema.parse(second)).toEqual(canonicalAnalysis);
    expect(first).toEqual(second);
    expect(jobsService.analyzeJob).toHaveBeenNthCalledWith(1, 'job-456', 'user-123');
    expect(jobsService.analyzeJob).toHaveBeenNthCalledWith(2, 'job-456', 'user-123');
  });
});
