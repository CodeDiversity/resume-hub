import { describe, it, expect, vi, beforeEach } from 'vitest';
import { extractKeywords, generateDraft } from '../coverLetterAi';

// Mock global fetch
const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

describe('coverLetterAi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('extractKeywords', () => {
    it('calls /coverLetters/ai/keywords with job description', async () => {
      const mockResponse = {
        ok: true,
        json: () => Promise.resolve({ keywords: ['TypeScript'], suggestions: ['strong skills'] }),
      };
      mockFetch.mockResolvedValue(mockResponse);

      const result = await extractKeywords('We are looking for a TypeScript developer');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/coverLetters/ai/keywords'),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ jobDescription: 'We are looking for a TypeScript developer' }),
        }),
      );
      expect(result).toEqual({ keywords: ['TypeScript'], suggestions: ['strong skills'] });
    });

    it('throws error when response is not ok', async () => {
      mockFetch.mockResolvedValue({ ok: false });

      await expect(extractKeywords('job description')).rejects.toThrow('Failed to extract keywords');
    });
  });

  describe('generateDraft', () => {
    const draftParams = {
      templateBlocks: {
        salutation: 'Dear Hiring Manager',
        opening: 'I am excited',
        body: ['I have experience'],
        closing: 'Thank you',
        signature: 'Best regards',
      },
      jobDescription: 'We are looking for a developer',
      jobTitle: 'Software Engineer',
      company: 'Acme Corp',
      resumeBullets: ['Led a team'],
    };

    it('calls /coverLetters/ai/draft with draft parameters', async () => {
      const mockResponse = {
        ok: true,
        json: () =>
          Promise.resolve({
            content: draftParams.templateBlocks,
            confidence: 'high',
          }),
      };
      mockFetch.mockResolvedValue(mockResponse);

      const result = await generateDraft(draftParams);

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/coverLetters/ai/draft'),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
          body: JSON.stringify(draftParams),
        }),
      );
      expect(result.confidence).toBe('high');
    });

    it('throws error when response is not ok', async () => {
      mockFetch.mockResolvedValue({ ok: false });

      await expect(generateDraft(draftParams)).rejects.toThrow('Failed to generate draft');
    });
  });
});
