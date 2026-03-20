import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ResumeAiController } from '../resume-ai.controller';
import { ResumeAiService } from '../resume-ai.service';
import { RewriteSuccess, NeedsMoreDetail } from '@shared/ai-resume-assistant.schema';

describe('ResumeAiController', () => {
  let controller: ResumeAiController;
  let resumeAiService: jest.Mocked<ResumeAiService>;

  const mockResumeAiService = {
    rewriteBullet: jest.fn(),
  };

  const mockRequest = {
    user: { id: 'user-123' },
  } as any;

  const rewriteRequest = {
    bulletId: 'bullet-123',
    originalText: 'Led a team of 5 engineers',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ResumeAiController],
      providers: [
        { provide: ResumeAiService, useValue: mockResumeAiService },
        { provide: ConfigService, useValue: { get: jest.fn().mockReturnValue('true') } },
      ],
    }).compile();

    controller = module.get<ResumeAiController>(ResumeAiController);
    resumeAiService = module.get(ResumeAiService);

    jest.clearAllMocks();
  });

  describe('rewriteBullet', () => {
    it('returns successful rewrite response from service', async () => {
      const successResponse: RewriteSuccess = {
        variant: 'rewrite',
        bulletId: 'bullet-123',
        rewrittenText: 'Led a team of 5 engineers to deliver a new feature',
        improvements: ['Added specific outcome'],
        confidence: 'high',
      };

      resumeAiService.rewriteBullet.mockResolvedValue(successResponse);

      const result = await controller.rewriteBullet(rewriteRequest, mockRequest);

      expect(resumeAiService.rewriteBullet).toHaveBeenCalledWith('user-123', rewriteRequest);
      expect(result.variant).toBe('rewrite');
      expect((result as any).rewrittenText).toBe('Led a team of 5 engineers to deliver a new feature');
    });

    it('returns needs_more_detail response when service returns that variant', async () => {
      const needsMoreResponse: NeedsMoreDetail = {
        variant: 'needs_more_detail',
        bulletId: 'bullet-123',
        message: 'Need more specific metrics',
        missingDetails: ['Quantifiable results'],
        confidence: 'low',
      };

      resumeAiService.rewriteBullet.mockResolvedValue(needsMoreResponse);

      const result = await controller.rewriteBullet(rewriteRequest, mockRequest);

      expect(result.variant).toBe('needs_more_detail');
      expect((result as any).message).toBe('Need more specific metrics');
    });

    it('passes through error responses from service', async () => {
      const errorResponse: NeedsMoreDetail = {
        variant: 'needs_more_detail',
        bulletId: 'bullet-123',
        message: 'The request timed out. Please try again.',
        missingDetails: [],
        confidence: 'low',
      };

      resumeAiService.rewriteBullet.mockResolvedValue(errorResponse);

      const result = await controller.rewriteBullet(rewriteRequest, mockRequest);

      expect(result.variant).toBe('needs_more_detail');
      expect((result as any).confidence).toBe('low');
    });
  });
});
