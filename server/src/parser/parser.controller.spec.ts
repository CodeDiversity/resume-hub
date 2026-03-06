import { Test, TestingModule } from '@nestjs/testing';
import { ParserController } from './parser.controller';
import { JobAnalysisOrchestratorService } from '../analysis/job-analysis-orchestrator.service';

describe('ParserController', () => {
  let controller: ParserController;
  let jobAnalysisOrchestratorService: {
    analyzeSavedJobDescription: jest.Mock;
  };

  beforeEach(async () => {
    jobAnalysisOrchestratorService = {
      analyzeSavedJobDescription: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ParserController],
      providers: [
        {
          provide: JobAnalysisOrchestratorService,
          useValue: jobAnalysisOrchestratorService,
        },
      ],
    }).compile();

    controller = module.get<ParserController>(ParserController);
  });

  it('delegates /parser/analyze using saved job id and authenticated user id', async () => {
    const analysis = { score: 82, summary: 'Strong match' };
    jobAnalysisOrchestratorService.analyzeSavedJobDescription.mockResolvedValue(analysis);

    const req = { user: { id: 'user-123' } };
    const result = await controller.analyzeJobDescription(req, { jobId: 'job-456' });

    expect(result).toEqual(analysis);
    expect(jobAnalysisOrchestratorService.analyzeSavedJobDescription).toHaveBeenCalledWith('job-456', 'user-123');
  });
});
