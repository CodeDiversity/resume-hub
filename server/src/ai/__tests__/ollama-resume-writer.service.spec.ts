import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { OllamaResumeWriterService, RewriteResult } from '../ollama-resume-writer.service';
import { BulletRewriteRequest } from '@shared/ai-resume-assistant.schema';

describe('OllamaResumeWriterService', () => {
  let service: OllamaResumeWriterService;

  const mockConfigService = {
    get: jest.fn((key: string, defaultValue?: string | number) => {
      const config: Record<string, string | number> = {
        OLLAMA_BASE_URL: 'http://localhost:11434',
        OLLAMA_MODEL: 'llama3',
        OLLAMA_TIMEOUT: 5000,
      };
      return config[key] ?? defaultValue;
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OllamaResumeWriterService,
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<OllamaResumeWriterService>(OllamaResumeWriterService);
  });

  describe('rewriteBullet', () => {
    const baseRequest: BulletRewriteRequest = {
      bulletId: 'bullet-123',
      originalText: 'Led a team of 5 engineers',
    };

    describe('successful rewrite response', () => {
      it('returns parsed rewrite response when valid JSON received', async () => {
        // Test the validation logic with parsed JSON object
        const parsedData = {
          variant: 'rewrite',
          bulletId: 'bullet-123',
          rewrittenText: 'Led a team of 5 engineers to deliver a new feature',
          improvements: ['Added specific outcome', 'More professional tone'],
          confidence: 'high',
        };

        const result = service['validateResponse'](parsedData, 'bullet-123');

        expect(result.variant).toBe('rewrite');
        expect(result.bulletId).toBe('bullet-123');
        expect((result as any).rewrittenText).toBe('Led a team of 5 engineers to deliver a new feature');
        expect(result.confidence).toBe('high');
      });

      it('returns needs_more_detail when model indicates insufficient info', async () => {
        const parsedData = {
          variant: 'needs_more_detail',
          bulletId: 'bullet-123',
          message: 'Need more specific metrics or outcomes',
          missingDetails: ['Quantifiable results', 'Project scope'],
          confidence: 'low',
        };

        const result = service['validateResponse'](parsedData, 'bullet-123');

        expect(result.variant).toBe('needs_more_detail');
        expect(result.confidence).toBe('low');
      });
    });

    describe('invalid JSON handling', () => {
      it('throws error for non-JSON response', () => {
        const invalidResponse = { message: { content: 'Not valid JSON' } };

        expect(() => {
          service['parseResponse'](invalidResponse, 'bullet-123');
        }).toThrow('Invalid JSON');
      });

      it('throws error for missing message content', () => {
        const emptyResponse = {};

        expect(() => {
          service['parseResponse'](emptyResponse, 'bullet-123');
        }).toThrow('Missing message content');
      });

      it('throws error for invalid response structure', () => {
        const invalidResponse = { message: { content: '{"invalid": true}' } };

        expect(() => {
          service['parseResponse'](invalidResponse, 'bullet-123');
        }).toThrow('Invalid JSON');
      });
    });

    describe('schema validation', () => {
      it('validates rewrite response has required fields', () => {
        const invalidRewrite = {
          variant: 'rewrite',
          // missing bulletId, rewrittenText, improvements
        };

        expect(() => {
          service['validateResponse'](invalidRewrite, 'bullet-123');
        }).toThrow('Missing rewrittenText');
      });

      it('defaults confidence to medium when not specified', () => {
        const parsedData = {
          variant: 'rewrite',
          bulletId: 'bullet-123',
          rewrittenText: 'Led team of engineers',
          improvements: ['Better wording'],
          // confidence not specified
        };

        const result = service['validateResponse'](parsedData, 'bullet-123');

        expect((result as any).confidence).toBe('medium');
      });
    });

    describe('error normalization', () => {
      it('normalizes timeout errors', () => {
        const error = new Error('Request timeout');

        const normalized = service['normalizeError'](error);

        expect(normalized.type).toBe('timeout');
      });

      it('normalizes network errors', () => {
        const error = new Error('ECONNREFUSED');

        const normalized = service['normalizeError'](error);

        expect(normalized.type).toBe('network');
      });

      it('normalizes invalid JSON errors', () => {
        const error = new Error('Invalid JSON in response');

        const normalized = service['normalizeError'](error);

        expect(normalized.type).toBe('invalid_json');
      });

      it('handles unknown errors gracefully', () => {
        const normalized = service['normalizeError']('string error' as any);

        expect(normalized.type).toBe('network');
      });
    });
  });
});
