import { Test, TestingModule } from '@nestjs/testing';
import { CoverLetterAiService } from '../../cover-letter-ai/cover-letter-ai.service';
import { OllamaResumeWriterService } from '../ollama-resume-writer.service';

describe('CoverLetterAiService', () => {
  let service: CoverLetterAiService;
  let ollamaWriterService: jest.Mocked<OllamaResumeWriterService>;

  const mockOllamaWriterService = {
    callOllamaWithTimeout: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CoverLetterAiService,
        { provide: OllamaResumeWriterService, useValue: mockOllamaWriterService },
      ],
    }).compile();

    service = module.get<CoverLetterAiService>(CoverLetterAiService);
    ollamaWriterService = module.get(OllamaResumeWriterService);

    jest.clearAllMocks();
  });

  describe('extractKeywords', () => {
    const extractKeywordsDto = {
      jobDescription: 'We are looking for a software engineer with experience in TypeScript, React, and Node.js.',
    };

    it('returns keywords and suggestions from AI response', async () => {
      mockOllamaWriterService.callOllamaWithTimeout.mockResolvedValue({
        success: true,
        data: {
          message: {
            content: JSON.stringify({
              keywords: ['TypeScript', 'React', 'Node.js'],
              suggestions: ['strong problem-solving skills', 'team leadership experience'],
            }),
          },
        },
      });

      const result = await service.extractKeywords('user-123', extractKeywordsDto);

      expect(result.keywords).toEqual(['TypeScript', 'React', 'Node.js']);
      expect(result.suggestions).toEqual(['strong problem-solving skills', 'team leadership experience']);
    });

    it('truncates job description to 3000 characters', async () => {
      const longDescription = 'x'.repeat(3500);
      mockOllamaWriterService.callOllamaWithTimeout.mockResolvedValue({
        success: true,
        data: { message: { content: '{"keywords":[],"suggestions":[]}' } },
      });

      await service.extractKeywords('user-123', { jobDescription: longDescription });

      const callArg = mockOllamaWriterService.callOllamaWithTimeout.mock.calls[0][0];
      const promptContent = callArg.messages[0].content as string;
      expect(promptContent.length).toBeLessThan(3500);
    });

    it('returns empty arrays on AI failure', async () => {
      mockOllamaWriterService.callOllamaWithTimeout.mockResolvedValue({
        success: false,
        error: { type: 'timeout', message: 'Request timed out' },
      });

      const result = await service.extractKeywords('user-123', extractKeywordsDto);

      expect(result.keywords).toEqual([]);
      expect(result.suggestions).toEqual([]);
    });
  });

  describe('generateDraft', () => {
    const generateDraftDto = {
      jobTitle: 'Software Engineer',
      company: 'Acme Corp',
      jobDescription: 'We are looking for a software engineer with experience in TypeScript and React.',
      templateBlocks: {
        salutation: 'Dear Hiring Manager,',
        opening: 'I am excited to apply for the position.',
        body: ['I have extensive experience.', 'My skills include...'],
        closing: 'Thank you for your consideration.',
        signature: 'Best regards',
      },
      resumeBullets: ['Led a team of 5 engineers', 'Delivered 10+ projects'],
    };

    it('returns generated cover letter content with confidence', async () => {
      mockOllamaWriterService.callOllamaWithTimeout.mockResolvedValue({
        success: true,
        data: {
          message: {
            content: JSON.stringify({
              salutation: 'Dear Hiring Manager,',
              opening: 'I am excited to apply for the Software Engineer position at Acme Corp.',
              body: ['I have 5 years of experience in TypeScript and React.', 'I have led teams of up to 10 people.'],
              closing: 'Thank you for your time and consideration.',
              signature: 'Sincerely, John Doe',
            }),
          },
        },
      });

      const result = await service.generateDraft('user-123', generateDraftDto);

      expect(result.content.salutation).toBe('Dear Hiring Manager,');
      expect(result.content.opening).toContain('Software Engineer');
      expect(result.content.body).toHaveLength(2);
      expect(result.confidence).toBe('high');
    });

    it('returns low confidence when response is incomplete', async () => {
      mockOllamaWriterService.callOllamaWithTimeout.mockResolvedValue({
        success: true,
        data: {
          message: {
            content: JSON.stringify({
              salutation: 'Dear Hiring Manager,',
              // missing other fields
            }),
          },
        },
      });

      const result = await service.generateDraft('user-123', generateDraftDto);

      expect(result.confidence).toBe('low');
    });

    it('falls back to template blocks on AI failure', async () => {
      mockOllamaWriterService.callOllamaWithTimeout.mockResolvedValue({
        success: false,
        error: { type: 'network', message: 'Network error' },
      });

      const result = await service.generateDraft('user-123', generateDraftDto);

      expect(result.content).toEqual(generateDraftDto.templateBlocks);
      expect(result.confidence).toBe('low');
    });
  });
});
