import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JobsController } from '../jobs.controller';
import { JobsService } from '../jobs.service';
import { ParserController } from '../../parser/parser.controller';
import { ParserService } from '../../parser/parser.service';
import { JobAnalysisOrchestratorService } from '../../analysis/job-analysis-orchestrator.service';
import { JobAnalysisSchema } from '@shared/analysis.schema';

describe('Saved-job analysis contract parity at route boundaries', () => {
  let jobsController: JobsController;
  let parserController: ParserController;
  let jobsService: {
    analyzeJob: jest.Mock;
  };
  let jobAnalysisOrchestratorService: {
    analyzeSavedJobDescription: jest.Mock;
  };

  const canonicalAnalysis = {
    score: 85,
    summary: 'Strong fit with one missing requirement.',
    matched: [
      {
        canonicalId: 'React',
        score: 1,
        isPriority: true,
        category: 'TECHNICAL',
        provenance: [{ source: 'Skill', detail: 'React' }],
      },
    ],
    missing: [
      {
        canonicalId: 'Kubernetes',
        isPriority: true,
        category: 'TECHNICAL',
      },
    ],
    suggestions: [
      {
        id: 's-1',
        keyword: 'Kubernetes',
        category: 'CONTENT_GAP',
        action: 'CREATE_CONTENT',
        title: 'Add Kubernetes evidence',
        description: 'Describe Kubernetes deployment ownership.',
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
    jobAnalysisOrchestratorService = {
      analyzeSavedJobDescription: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [JobsController, ParserController],
      providers: [
        { provide: JobsService, useValue: jobsService },
        { provide: JobAnalysisOrchestratorService, useValue: jobAnalysisOrchestratorService },
        { provide: ParserService, useValue: { extractJobFields: jest.fn(), extractJobFieldsWithAI: jest.fn() } },
        { provide: ConfigService, useValue: { get: jest.fn().mockReturnValue('true') } },
      ],
    }).compile();

    jobsController = module.get<JobsController>(JobsController);
    parserController = module.get<ParserController>(ParserController);
  });

  it('returns identical canonical contract payload across canonical GET, repeated GET, and legacy POST', async () => {
    jobsService.analyzeJob.mockResolvedValue(canonicalAnalysis);
    jobAnalysisOrchestratorService.analyzeSavedJobDescription.mockResolvedValue(canonicalAnalysis);

    const req = { user: { id: 'user-123' } };

    const canonicalFirst = await jobsController.analyze(req, 'job-456');
    const canonicalSecond = await jobsController.analyze(req, 'job-456');
    const legacy = await parserController.analyzeJobDescription(req, { jobId: 'job-456' });

    const parsedCanonicalFirst = JobAnalysisSchema.parse(canonicalFirst);
    const parsedCanonicalSecond = JobAnalysisSchema.parse(canonicalSecond);
    const parsedLegacy = JobAnalysisSchema.parse(legacy);

    expect(parsedCanonicalFirst).toEqual(parsedCanonicalSecond);
    expect(parsedCanonicalFirst).toEqual(parsedLegacy);

    expect(parsedLegacy.score).toBe(parsedCanonicalFirst.score);
    expect(parsedLegacy.matched).toEqual(parsedCanonicalFirst.matched);
    expect(parsedLegacy.missing).toEqual(parsedCanonicalFirst.missing);
    expect(parsedLegacy.suggestions).toEqual(parsedCanonicalFirst.suggestions);
    expect(parsedLegacy.breakdown).toEqual(parsedCanonicalFirst.breakdown);

    expect(jobsService.analyzeJob).toHaveBeenNthCalledWith(1, 'job-456', 'user-123');
    expect(jobsService.analyzeJob).toHaveBeenNthCalledWith(2, 'job-456', 'user-123');
    expect(jobAnalysisOrchestratorService.analyzeSavedJobDescription).toHaveBeenCalledWith('job-456', 'user-123');
  });
});
