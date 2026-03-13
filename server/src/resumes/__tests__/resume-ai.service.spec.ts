import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ResumeAiService } from '../resume-ai.service';
import { OllamaResumeWriterService, RewriteResult } from '../../ai/ollama-resume-writer.service';
import { JobsService } from '../../jobs/jobs.service';
import { BulletRewriteRequest, RewriteSuccess, NeedsMoreDetail } from '@shared/ai-resume-assistant.schema';

describe('ResumeAiService', () => {
  let service: ResumeAiService;
  let ollamaWriterService: jest.Mocked<OllamaResumeWriterService>;
  let jobsService: jest.Mocked<JobsService>;

  const mockOllamaWriterService = {
    rewriteBullet: jest.fn(),
  };

  const mockJobsService = {
    findOne: jest.fn(),
  };

  const baseRequest: BulletRewriteRequest = {
    bulletId: 'bullet-123',
    originalText: 'Led a team of 5 engineers',
  };

  const userId = 'user-123';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResumeAiService,
        { provide: OllamaResumeWriterService, useValue: mockOllamaWriterService },
        { provide: JobsService, useValue: mockJobsService },
      ],
    }).compile();

    service = module.get<ResumeAiService>(ResumeAiService);
    ollamaWriterService = module.get(OllamaResumeWriterService);
    jobsService = module.get(JobsService);

    jest.clearAllMocks();
  });

  describe('rewriteBullet', () => {
    describe('no-job flow', () => {
      it('delegates to Ollama writer without job context when no jobId provided', async () => {
        const successResult: RewriteResult = {
          success: true,
          data: {
            variant: 'rewrite',
            bulletId: 'bullet-123',
            rewrittenText: 'Led a team of 5 engineers to deliver a new feature',
            improvements: ['Added specific outcome'],
            confidence: 'high',
          } as RewriteSuccess,
        };

        ollamaWriterService.rewriteBullet.mockResolvedValue(successResult);

        const result = await service.rewriteBullet(userId, baseRequest);

        expect(jobsService.findOne).not.toHaveBeenCalled();
        expect(ollamaWriterService.rewriteBullet).toHaveBeenCalledWith({
          bulletId: 'bullet-123',
          originalText: 'Led a team of 5 engineers',
          jobContext: undefined,
        });
        expect(result.variant).toBe('rewrite');
        expect((result as any).rewrittenText).toBe('Led a team of 5 engineers to deliver a new feature');
      });

      it('returns needs_more_detail when Ollama returns that variant', async () => {
        const needsMoreResult: RewriteResult = {
          success: true,
          data: {
            variant: 'needs_more_detail',
            bulletId: 'bullet-123',
            message: 'Need more specific metrics',
            missingDetails: ['Quantifiable results'],
            confidence: 'low',
          } as NeedsMoreDetail,
        };

        ollamaWriterService.rewriteBullet.mockResolvedValue(needsMoreResult);

        const result = await service.rewriteBullet(userId, baseRequest);

        expect(result.variant).toBe('needs_more_detail');
      });
    });

    describe('job-enriched flow', () => {
      it('loads job description and adds to context when jobId provided', async () => {
        const mockJob = {
          id: 'job-456',
          jobDescription: 'Looking for React developer with TypeScript experience',
        };

        jobsService.findOne.mockResolvedValue(mockJob as any);

        const successResult: RewriteResult = {
          success: true,
          data: {
            variant: 'rewrite',
            bulletId: 'bullet-123',
            rewrittenText: 'Led a team of 5 engineers using React and TypeScript',
            improvements: ['Added technology keywords'],
            confidence: 'high',
          } as RewriteSuccess,
        };

        ollamaWriterService.rewriteBullet.mockResolvedValue(successResult);

        const requestWithJob = { ...baseRequest, jobId: 'job-456' };
        const result = await service.rewriteBullet(userId, requestWithJob);

        expect(jobsService.findOne).toHaveBeenCalledWith('job-456', userId);
        expect(ollamaWriterService.rewriteBullet).toHaveBeenCalledWith({
          bulletId: 'bullet-123',
          originalText: 'Led a team of 5 engineers',
          jobId: 'job-456',
          jobContext: 'Looking for React developer with TypeScript experience',
        });
        expect(result.variant).toBe('rewrite');
      });

      it('uses provided jobContext over job description when both present', async () => {
        const mockJob = {
          id: 'job-456',
          jobDescription: 'Job description from DB',
        };

        jobsService.findOne.mockResolvedValue(mockJob as any);

        const successResult: RewriteResult = {
          success: true,
          data: {
            variant: 'rewrite',
            bulletId: 'bullet-123',
            rewrittenText: 'Led a team of 5 engineers',
            improvements: [],
            confidence: 'medium',
          } as RewriteSuccess,
        };

        ollamaWriterService.rewriteBullet.mockResolvedValue(successResult);

        const requestWithBoth = {
          ...baseRequest,
          jobId: 'job-456',
          jobContext: 'Custom job context',
        };
        const result = await service.rewriteBullet(userId, requestWithBoth);

        expect(ollamaWriterService.rewriteBullet).toHaveBeenCalledWith({
          bulletId: 'bullet-123',
          originalText: 'Led a team of 5 engineers',
          jobId: 'job-456',
          jobContext: 'Custom job context',
        });
        expect(result.variant).toBe('rewrite');
      });
    });

    describe('error handling', () => {
      it('throws NotFoundException when jobId provided but job not found', async () => {
        jobsService.findOne.mockResolvedValue(null);

        const requestWithJob = { ...baseRequest, jobId: 'nonexistent-job' };

        await expect(service.rewriteBullet(userId, requestWithJob)).rejects.toThrow(
          NotFoundException,
        );
      });

      it('returns safe failure response when Ollama service fails', async () => {
        const failureResult: RewriteResult = {
          success: false,
          error: { type: 'timeout', message: 'Request timed out' },
        };

        ollamaWriterService.rewriteBullet.mockResolvedValue(failureResult);

        const result = await service.rewriteBullet(userId, baseRequest);

        expect(result.variant).toBe('needs_more_detail');
        expect(result.confidence).toBe('low');
        expect((result as any).message).toBe('The request timed out. Please try again.');
      });

      it('returns network error message for network failures', async () => {
        const failureResult: RewriteResult = {
          success: false,
          error: { type: 'network', message: 'Connection refused' },
        };

        ollamaWriterService.rewriteBullet.mockResolvedValue(failureResult);

        const result = await service.rewriteBullet(userId, baseRequest);

        expect(result.variant).toBe('needs_more_detail');
        expect((result as any).message).toBe('Unable to connect to the AI service. Please check your connection.');
      });

      it('returns generic error for unknown error types', async () => {
        const failureResult: RewriteResult = {
          success: false,
          error: { type: 'schema_mismatch', message: 'Something went wrong' },
        };

        ollamaWriterService.rewriteBullet.mockResolvedValue(failureResult);

        const result = await service.rewriteBullet(userId, baseRequest);

        expect(result.variant).toBe('needs_more_detail');
        expect((result as any).message).toBe('The AI response format was unexpected. Please try again.');
      });
    });
  });
});
