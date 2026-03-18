import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JobExtractionService } from '../job-extraction.service';

// Mock fetch globally
global.fetch = jest.fn();

describe('JobExtractionService', () => {
  let service: JobExtractionService;

  // Mock Ollama API response
  const mockOllamaResponse = {
    message: {
      content: JSON.stringify({
        title: { value: 'Senior Software Engineer', confidence: 'high' },
        company: { value: 'Tech Corp', confidence: 'high' },
        location: { value: 'San Francisco, CA', confidence: 'medium' },
        remoteStatus: { value: 'REMOTE', confidence: 'high' },
      }),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JobExtractionService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultValue?: unknown) => {
              if (key === 'AI_ENABLED') return 'true';  // ConfigService returns string
              if (key === 'OLLAMA_BASE_URL') return 'http://localhost:11434';
              if (key === 'OLLAMA_MODEL') return 'llama3';
              if (key === 'OLLAMA_TIMEOUT') return 15000;
              return defaultValue;
            }),
          },
        },
      ],
    }).compile();

    service = module.get<JobExtractionService>(JobExtractionService);
    // Manually call onModuleInit since Test.createTestingModule doesn't call lifecycle hooks
    service.onModuleInit();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('extractFields', () => {
    it('should return structured fields with per-field confidence', async () => {
      // Mock the fetch call
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: jest.fn().mockResolvedValueOnce(mockOllamaResponse),
      });

      const result = await service.extractFields('Senior Software Engineer at Tech Corp in San Francisco, CA');

      expect(result).toHaveProperty('title');
      expect(result).toHaveProperty('company');
      expect(result).toHaveProperty('location');
      expect(result).toHaveProperty('remoteStatus');
      expect(result.title.value).toBe('Senior Software Engineer');
      expect(result.title.confidence).toBe('HIGH');
    });

    it('should leave fields blank when unsure (empty string, not fabricated)', async () => {
      // Mock response with empty values
      const uncertainResponse = {
        message: {
          content: JSON.stringify({
            title: { value: '', confidence: 'low' },
            company: { value: '', confidence: 'low' },
            location: { value: '', confidence: 'low' },
            remoteStatus: { value: '', confidence: 'low' },
          }),
        },
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: jest.fn().mockResolvedValueOnce(uncertainResponse),
      });

      // When AI cannot determine a field, it should return empty string
      const result = await service.extractFields('Some random text with no job details');

      expect(result.title.value).toBe('');
      expect(result.company.value).toBe('');
      expect(result.location.value).toBe('');
      expect(result.remoteStatus.value).toBe('');
    });

    it('should throw error on timeout for quiet fallback', async () => {
      // Mock a timeout scenario - service should throw error for quiet fallback pattern
      (global.fetch as jest.Mock).mockImplementationOnce(
        () => new Promise((_, reject) => setTimeout(() => reject(new Error('AbortError: The operation was aborted')), 100))
      );

      // When AI fails, it should throw so the parser can fall back to deterministic
      await expect(service.extractFields('Job description')).rejects.toThrow();
    });

    it('should throw error on network failure for quiet fallback', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      });

      await expect(service.extractFields('Job description')).rejects.toThrow();
    });

    it('should throw error on invalid JSON response for quiet fallback', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: jest.fn().mockResolvedValueOnce({ message: { content: 'invalid json' } }),
      });

      await expect(service.extractFields('Job description')).rejects.toThrow();
    });
  });
});
