import { Test, TestingModule } from '@nestjs/testing';
import { ParserService } from '../parser.service';
import { BulletsService } from '../../bullets/bullets.service';
import { PrismaService } from '../../prisma/prisma.service';
import { ParserEngineService } from '../parser-engine.service';
import { JobExtractionService } from '../../ai/job-extraction.service';
import { ExtractedField } from '../dto/extract-job.dto';

describe('ParserService - extractJobFields', () => {
  let service: ParserService;
  let mockBulletsService: { findAll: jest.Mock };
  let mockJobExtractionService: {
    extractFields: jest.Mock;
  };

  beforeEach(async () => {
    mockBulletsService = {
      findAll: jest.fn(),
    };

    mockJobExtractionService = {
      extractFields: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ParserService,
        ParserEngineService,
        {
          provide: BulletsService,
          useValue: mockBulletsService,
        },
        {
          provide: PrismaService,
          useValue: {
            job: {
              findFirst: jest.fn(),
            },
          },
        },
        {
          provide: JobExtractionService,
          useValue: mockJobExtractionService,
        },
      ],
    }).compile();

    service = module.get<ParserService>(ParserService);
  });

  describe('extractJobFields - Deterministic Extraction', () => {
    // Test 1: Extracts job title from standard format "Senior Software Engineer at Tech Corp"
    it('should extract job title from standard format', () => {
      const input = 'Senior Software Engineer at Tech Corp in San Francisco, CA';
      const result = service.extractJobFields(input);

      expect(result.title.value).toBe('Senior Software Engineer');
      expect(result.title.confidence).toBe('MEDIUM');
    });

    // Test 2: Extracts company from "at Company" pattern
    it('should extract company from "at Company" pattern', () => {
      const input = 'Senior Software Engineer at Tech Corp in San Francisco, CA';
      const result = service.extractJobFields(input);

      expect(result.company.value).toBe('Tech Corp');
      expect(result.company.confidence).toBe('MEDIUM');
    });

    // Test 3: Extracts location from "in City, State" pattern
    it('should extract location from "in City, State" pattern', () => {
      const input = 'Senior Software Engineer at Tech Corp in San Francisco, CA';
      const result = service.extractJobFields(input);

      expect(result.location.value).toBe('San Francisco, CA');
      expect(result.location.confidence).toBe('HIGH');
    });

    // Test 4: Extracts remote status from keywords (remote, hybrid, onsite)
    it('should extract REMOTE status from remote keywords', () => {
      const input = 'Senior Software Engineer at Tech Corp - Fully Remote';
      const result = service.extractJobFields(input);

      expect(result.remoteStatus.value).toBe('REMOTE');
      expect(result.remoteStatus.confidence).toBe('HIGH');
    });

    it('should extract HYBRID status from hybrid keywords', () => {
      const input = 'Senior Software Engineer at Tech Corp - Hybrid 3 days';
      const result = service.extractJobFields(input);

      expect(result.remoteStatus.value).toBe('HYBRID');
      expect(result.remoteStatus.confidence).toBe('HIGH');
    });

    it('should extract ONSITE status from onsite keywords', () => {
      const input = 'Senior Software Engineer at Tech Corp - Onsite';
      const result = service.extractJobFields(input);

      expect(result.remoteStatus.value).toBe('ONSITE');
      expect(result.remoteStatus.confidence).toBe('HIGH');
    });

    // Test 5: Returns LOW confidence for missing/unclear fields (QUAL-03)
    it('should return LOW confidence for missing title', () => {
      const input = 'Looking for someone to join our team at Tech Corp in San Francisco, CA';
      const result = service.extractJobFields(input);

      expect(result.title.value).toBe('');
      expect(result.title.confidence).toBe('LOW');
    });

    it('should return LOW confidence for missing company', () => {
      // Use input that truly has no company pattern
      const input = 'Software Engineer position available now';
      const result = service.extractJobFields(input);

      expect(result.company.value).toBe('');
      expect(result.company.confidence).toBe('LOW');
    });

    // Test 6: Input is sanitized - HTML/script tags stripped (QUAL-01)
    it('should sanitize HTML script tags from input', () => {
      const input = '<script>alert("xss")</script>Senior Software Engineer at Tech Corp';
      const result = service.extractJobFields(input);

      // Script should be stripped
      expect(result.title.value).toBe('Senior Software Engineer');
      expect(result.title.value).not.toContain('<script>');
    });

    it('should sanitize HTML tags from input', () => {
      const input = '<div><p>Senior Software Engineer</p></div> at Tech Corp';
      const result = service.extractJobFields(input);

      expect(result.title.value).toBe('Senior Software Engineer');
      expect(result.title.value).not.toContain('<div>');
      expect(result.title.value).not.toContain('<p>');
    });

    // Test 7: Empty input returns LOW confidence (QUAL-02)
    it('should return LOW confidence for empty input', () => {
      const input = '';
      const result = service.extractJobFields(input);

      expect(result.title.value).toBe('');
      expect(result.title.confidence).toBe('LOW');
      expect(result.company.value).toBe('');
      expect(result.company.confidence).toBe('LOW');
      expect(result.location.value).toBe('');
      expect(result.location.confidence).toBe('LOW');
    });

    // Test 8: Very short input returns LOW confidence (QUAL-02)
    it('should return LOW confidence for very short input', () => {
      // Less than 3 chars - below minimum threshold for title
      const input = 'ab';
      const result = service.extractJobFields(input);

      expect(result.title.value).toBe('');
      expect(result.title.confidence).toBe('LOW');
    });

    // Test 9: Keywords extracted from job description (JIMP-03)
    it('should extract keywords from job description', () => {
      const input = `Senior Software Engineer at Tech Corp

We are looking for a React developer with TypeScript experience.

Requirements:
- JavaScript
- TypeScript
- React
- Node.js`;

      const result = service.extractJobFields(input);

      expect(result.keywords).toBeDefined();
      expect(result.keywords.length).toBeGreaterThan(0);
      // Keywords should include terms from the description
      const keywordTexts = result.keywords.map(k => k.keyword.toLowerCase());
      expect(keywordTexts.some(k => k.includes('react') || k.includes('javascript') || k.includes('typescript'))).toBe(true);
    });
  });

  describe('extractJobFieldsWithAI - AI Extraction with Fallback', () => {
    // Test 10: When useAi=true, attempts AI extraction first
    it('should use AI extraction when useAi is true and service is available', async () => {
      const mockAIResult = {
        title: { value: 'AI Extracted Title', confidence: 'HIGH' as const },
        company: { value: 'AI Company', confidence: 'HIGH' as const },
        location: { value: 'New York, NY', confidence: 'HIGH' as const },
        remoteStatus: { value: 'REMOTE' as const, confidence: 'HIGH' as const },
      };

      mockJobExtractionService.extractFields.mockResolvedValue(mockAIResult);

      const input = 'Senior Software Engineer at Tech Corp';
      const result = await service.extractJobFieldsWithAI(input, true);

      expect(mockJobExtractionService.extractFields).toHaveBeenCalled();
      expect(result.title.value).toBe('AI Extracted Title');
      expect(result.company.value).toBe('AI Company');
    });

    // Test 11: When AI throws error, falls back to deterministic extraction
    it('should fallback to deterministic when AI extraction fails', async () => {
      mockJobExtractionService.extractFields.mockRejectedValue(new Error('AI failure'));

      const input = 'Senior Software Engineer at Fallback Corp in Boston, MA';
      const result = await service.extractJobFieldsWithAI(input, true);

      // Should have called AI first
      expect(mockJobExtractionService.extractFields).toHaveBeenCalled();

      // Should fallback to deterministic results
      expect(result.title.value).toBe('Senior Software Engineer');
      expect(result.company.value).toBe('Fallback Corp');
      expect(result.location.value).toBe('Boston, MA');
    });

    // Test 12: When useAi=false, uses deterministic only
    it('should use deterministic extraction when useAi is false', async () => {
      const input = 'Senior Software Engineer at Deterministic Corp in Seattle, WA';
      const result = await service.extractJobFieldsWithAI(input, false);

      // Should NOT call AI service
      expect(mockJobExtractionService.extractFields).not.toHaveBeenCalled();

      // Should return deterministic results
      expect(result.title.value).toBe('Senior Software Engineer');
      expect(result.company.value).toBe('Deterministic Corp');
      expect(result.location.value).toBe('Seattle, WA');
    });

    // Test 13: Keywords always from deterministic regardless of AI path (JIMP-07)
    it('should always return keywords from deterministic path even with AI extraction', async () => {
      const mockAIResult = {
        title: { value: 'AI Title', confidence: 'HIGH' as const },
        company: { value: 'AI Company', confidence: 'HIGH' as const },
        location: { value: 'AI Location', confidence: 'HIGH' as const },
        remoteStatus: { value: 'REMOTE' as const, confidence: 'HIGH' as const },
      };

      mockJobExtractionService.extractFields.mockResolvedValue(mockAIResult);

      const input = 'Software Engineer at Test Corp\n\nLooking for Python and SQL experts.';
      const result = await service.extractJobFieldsWithAI(input, true);

      // Keywords should be from deterministic extraction (extractKeywords)
      expect(result.keywords).toBeDefined();
      expect(result.keywords.length).toBeGreaterThan(0);

      // Keywords from deterministic should include Python/SQL
      const keywordTexts = result.keywords.map(k => k.keyword.toLowerCase());
      expect(keywordTexts.some(k => k.includes('python') || k.includes('sql'))).toBe(true);
    });

    // Test 14: AI unavailable (no service) uses deterministic path
    it('should use deterministic when JobExtractionService is not injected', async () => {
      // Create a new instance without JobExtractionService
      const moduleWithoutAI: TestingModule = await Test.createTestingModule({
        providers: [
          ParserService,
          ParserEngineService,
          {
            provide: BulletsService,
            useValue: mockBulletsService,
          },
          {
            provide: PrismaService,
            useValue: {
              job: {
                findFirst: jest.fn(),
              },
            },
          },
          // Note: JobExtractionService NOT provided
        ],
      }).compile();

      const serviceWithoutAI = moduleWithoutAI.get<ParserService>(ParserService);

      const input = 'Senior Engineer at NoAI Corp in Chicago, IL';
      const result = await serviceWithoutAI.extractJobFieldsWithAI(input, true);

      // Should use deterministic since AI service not available
      expect(result.title.value).toBe('Senior Engineer');
      expect(result.company.value).toBe('NoAI Corp');
      expect(result.location.value).toBe('Chicago, IL');
    });
  });
});
