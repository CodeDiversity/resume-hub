import { describe, it, expect } from 'vitest';
import type { CoverLetterContent } from '@/features/coverLetters/types/coverLetter';
import type { PersonalizationValues } from '@/features/coverLetters/types/personalization';
import { substitutePlaceholders } from '@/features/coverLetters/utils/substitutePlaceholders';

const sampleContent: CoverLetterContent = {
  salutation: 'Dear {{hiringManager}},',
  opening: 'I am excited to apply to {{company}} for the {{jobTitle}} position.',
  body: [
    'As a {{jobTitle}} at {{company}}, I have developed extensive experience.',
    'My background as a {{jobTitle}} makes me an ideal candidate for {{company}}.',
  ],
  closing: 'Thank you for considering me for the {{jobTitle}} role at {{company}}.',
  signature: 'Best regards',
};

describe('substitutePlaceholders', () => {
  describe('PER-01: {{company}} placeholder', () => {
    it('substitutes {{company}} with values.company', () => {
      const values: PersonalizationValues = {
        company: 'Acme Corp',
        jobTitle: 'Software Engineer',
        hiringManager: 'Jane Smith',
      };
      const result = substitutePlaceholders(sampleContent, values);
      expect(result.opening).toContain('Acme Corp');
      expect(result.opening).not.toContain('{{company}}');
    });

    it('leaves raw {{company}} when company is blank', () => {
      const values: PersonalizationValues = {
        company: '',
        jobTitle: 'Software Engineer',
        hiringManager: 'Jane Smith',
      };
      const result = substitutePlaceholders(sampleContent, values);
      expect(result.opening).toContain('{{company}}');
    });

    it('leaves raw {{company}} when company key is missing from values object', () => {
      const values = {
        jobTitle: 'Software Engineer',
        hiringManager: 'Jane Smith',
      } as PersonalizationValues;
      const result = substitutePlaceholders(sampleContent, values);
      expect(result.opening).toContain('{{company}}');
    });
  });

  describe('PER-02: {{jobTitle}} placeholder', () => {
    it('substitutes {{jobTitle}} with values.jobTitle', () => {
      const values: PersonalizationValues = {
        company: 'Acme Corp',
        jobTitle: 'Senior Software Engineer',
        hiringManager: 'Jane Smith',
      };
      const result = substitutePlaceholders(sampleContent, values);
      expect(result.opening).toContain('Senior Software Engineer');
      expect(result.opening).not.toContain('{{jobTitle}}');
    });

    it('leaves raw {{jobTitle}} when jobTitle is blank', () => {
      const values: PersonalizationValues = {
        company: 'Acme Corp',
        jobTitle: '',
        hiringManager: 'Jane Smith',
      };
      const result = substitutePlaceholders(sampleContent, values);
      expect(result.opening).toContain('{{jobTitle}}');
    });
  });

  describe('PER-03: {{hiringManager}} placeholder with fallback', () => {
    it('substitutes {{hiringManager}} with values.hiringManager', () => {
      const values: PersonalizationValues = {
        company: 'Acme Corp',
        jobTitle: 'Software Engineer',
        hiringManager: 'Jane Smith',
      };
      const result = substitutePlaceholders(sampleContent, values);
      expect(result.salutation).toContain('Jane Smith');
      expect(result.salutation).not.toContain('{{hiringManager}}');
    });

    it('falls back to "Hiring Manager" when hiringManager is blank', () => {
      const values: PersonalizationValues = {
        company: 'Acme Corp',
        jobTitle: 'Software Engineer',
        hiringManager: '',
      };
      const result = substitutePlaceholders(sampleContent, values);
      expect(result.salutation).toContain('Hiring Manager');
      expect(result.salutation).not.toContain('{{hiringManager}}');
    });

    it('falls back to "Hiring Manager" when hiringManager is whitespace-only', () => {
      const values: PersonalizationValues = {
        company: 'Acme Corp',
        jobTitle: 'Software Engineer',
        hiringManager: '   ',
      };
      const result = substitutePlaceholders(sampleContent, values);
      expect(result.salutation).toContain('Hiring Manager');
    });
  });

  describe('Substitution scope: all content blocks', () => {
    it('substitutes placeholders in salutation', () => {
      const values: PersonalizationValues = {
        company: 'Acme Corp',
        jobTitle: 'Software Engineer',
        hiringManager: 'Jane Smith',
      };
      const result = substitutePlaceholders(sampleContent, values);
      expect(result.salutation).toBe('Dear Jane Smith,');
    });

    it('substitutes placeholders in opening', () => {
      const values: PersonalizationValues = {
        company: 'Acme Corp',
        jobTitle: 'Software Engineer',
        hiringManager: 'Jane Smith',
      };
      const result = substitutePlaceholders(sampleContent, values);
      expect(result.opening).toBe('I am excited to apply to Acme Corp for the Software Engineer position.');
    });

    it('substitutes placeholders in all body paragraphs', () => {
      const values: PersonalizationValues = {
        company: 'Acme Corp',
        jobTitle: 'Software Engineer',
        hiringManager: 'Jane Smith',
      };
      const result = substitutePlaceholders(sampleContent, values);
      expect(result.body[0]).toBe('As a Software Engineer at Acme Corp, I have developed extensive experience.');
      expect(result.body[1]).toBe('My background as a Software Engineer makes me an ideal candidate for Acme Corp.');
    });

    it('substitutes placeholders in closing', () => {
      const values: PersonalizationValues = {
        company: 'Acme Corp',
        jobTitle: 'Software Engineer',
        hiringManager: 'Jane Smith',
      };
      const result = substitutePlaceholders(sampleContent, values);
      expect(result.closing).toBe('Thank you for considering me for the Software Engineer role at Acme Corp.');
    });

    it('substitutes placeholders in signature', () => {
      const values: PersonalizationValues = {
        company: 'Acme Corp',
        jobTitle: 'Software Engineer',
        hiringManager: 'Jane Smith',
      };
      const result = substitutePlaceholders(sampleContent, values);
      expect(result.signature).toBe('Best regards');
    });
  });

  describe('Immutability', () => {
    it('does not mutate the original content object', () => {
      const values: PersonalizationValues = {
        company: 'Acme Corp',
        jobTitle: 'Software Engineer',
        hiringManager: 'Jane Smith',
      };
      const originalOpening = sampleContent.opening;
      substitutePlaceholders(sampleContent, values);
      expect(sampleContent.opening).toBe(originalOpening);
    });

    it('does not mutate the values object', () => {
      const values: PersonalizationValues = {
        company: 'Acme Corp',
        jobTitle: 'Software Engineer',
        hiringManager: 'Jane Smith',
      };
      substitutePlaceholders(sampleContent, values);
      expect(values.company).toBe('Acme Corp');
    });
  });
});
