import { Test, TestingModule } from '@nestjs/testing';
import { ParserController } from './parser.controller';
import { JobAnalysisOrchestratorService } from '../analysis/job-analysis-orchestrator.service';
import { ParserService } from './parser.service';
import { JobAnalysisSchema } from '@shared/analysis.schema';

describe('ParserController', () => {
  let controller: ParserController;
  let jobAnalysisOrchestratorService: {
    analyzeSavedJobDescription: jest.Mock;
  };
  let parserService: {
    extractJobFields: jest.Mock;
  };

  beforeEach(async () => {
    jobAnalysisOrchestratorService = {
      analyzeSavedJobDescription: jest.fn(),
    };
    parserService = {
      extractJobFields: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ParserController],
      providers: [
        {
          provide: JobAnalysisOrchestratorService,
          useValue: jobAnalysisOrchestratorService,
        },
        {
          provide: ParserService,
          useValue: parserService,
        },
      ],
    }).compile();

    controller = module.get<ParserController>(ParserController);
  });

  it('uses deterministic extraction for imported job text', async () => {
    const extraction = {
      title: { value: 'Software Engineer', confidence: 'MEDIUM' },
      company: { value: 'Acme', confidence: 'MEDIUM' },
      location: { value: '', confidence: 'LOW' },
      remoteStatus: { value: '', confidence: 'LOW' },
      keywords: [],
    };
    parserService.extractJobFields.mockReturnValue(extraction);

    await expect(controller.extractJob({ text: 'Software Engineer at Acme' })).resolves.toEqual(extraction);
    expect(parserService.extractJobFields).toHaveBeenCalledWith('Software Engineer at Acme');
  });

  it('delegates /parser/analyze using saved job id and authenticated user id', async () => {
    const analysis = {
      score: 82,
      summary: 'Strong match',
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
          canonicalId: 'GraphQL',
          isPriority: false,
          category: 'TECHNICAL',
        },
      ],
      suggestions: [
        {
          id: 's-1',
          keyword: 'GraphQL',
          category: 'CONTENT_GAP',
          action: 'CREATE_CONTENT',
          title: 'Add GraphQL evidence',
          description: 'Describe GraphQL project impact.',
          metadata: {},
        },
      ],
      breakdown: [],
      keywords: [],
    };
    jobAnalysisOrchestratorService.analyzeSavedJobDescription.mockResolvedValue(analysis);

    const req = { user: { id: 'user-123' } };
    const result = await controller.analyzeJobDescription(req, { jobId: 'job-456' });

    expect(result).toEqual(analysis);
    expect(JobAnalysisSchema.parse(result)).toEqual(analysis);
    expect(jobAnalysisOrchestratorService.analyzeSavedJobDescription).toHaveBeenCalledWith('job-456', 'user-123');
  });
});
