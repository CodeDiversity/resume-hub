import { describe, it, expect } from 'vitest';
import type { CoverLetterContent } from '@/features/coverLetters/types/coverLetter';
import { detectUnfilledPlaceholders } from '@/features/coverLetters/utils/detectUnfilledPlaceholders';

describe('detectUnfilledPlaceholders', () => {
  const createContent = (overrides: Partial<CoverLetterContent> = {}): CoverLetterContent => ({
    salutation: 'Dear {{hiringManager}},',
    opening: 'I am writing to apply for the {{jobTitle}} position at {{company}}.',
    body: ['I have experience in software development.'],
    closing: 'Thank you for considering me for the {{jobTitle}} role.',
    signature: 'Best regards',
    ...overrides,
  });

  it('returns empty array when all placeholders are filled', () => {
    const content = createContent({
      salutation: 'Dear John Smith,',
      opening: 'I am writing to apply for the Software Engineer position at Acme Corp.',
      body: ['I have experience in software development.'],
      closing: 'Thank you for considering me for the Software Engineer role.',
      signature: 'Best regards',
    });

    expect(detectUnfilledPlaceholders(content)).toEqual([]);
  });

  it('returns ["company"] when {{company}} is unfilled', () => {
    const content = createContent({
      opening: 'I am writing to apply for the Software Engineer position at {{company}}.',
      closing: 'Thank you for considering me for the Software Engineer role.',
    });

    expect(detectUnfilledPlaceholders(content)).toEqual(['company']);
  });

  it('returns ["jobTitle"] when {{jobTitle}} is unfilled', () => {
    const content = createContent({
      opening: 'I am writing to apply for the {{jobTitle}} position at Acme Corp.',
      closing: 'Thank you for considering me for the role.',
    });

    expect(detectUnfilledPlaceholders(content)).toEqual(['jobTitle']);
  });

  it('returns ["company", "jobTitle"] when both are unfilled', () => {
    const content = createContent({
      opening: 'I am writing to apply for the {{jobTitle}} position at {{company}}.',
    });

    expect(detectUnfilledPlaceholders(content)).toEqual(['company', 'jobTitle']);
  });

  it('does not check {{hiringManager}} (always substituted with fallback)', () => {
    const content = createContent({
      salutation: 'Dear {{hiringManager}},',
      opening: 'I am writing to apply for the Software Engineer position at Acme Corp.',
      body: ['I have experience in software development.'],
      closing: 'Thank you for considering me for the role.',
      signature: 'Best regards',
    });

    // hiringManager should never appear as raw placeholder after substitution
    expect(detectUnfilledPlaceholders(content)).toEqual([]);
  });

  it('handles empty body array', () => {
    const content = createContent({
      body: [],
      salutation: 'Dear Hiring Manager,',
      opening: 'I am writing to apply for the Software Engineer position at Acme Corp.',
      closing: 'Thank you for your consideration.',
      signature: 'Best regards',
    });
    expect(detectUnfilledPlaceholders(content)).toEqual([]);
  });

  it('handles empty strings for all fields', () => {
    const content = createContent({
      salutation: '',
      opening: '',
      body: [],
      closing: '',
      signature: '',
    });

    expect(detectUnfilledPlaceholders(content)).toEqual([]);
  });

  it('finds unfilled placeholder in closing', () => {
    const content = createContent({
      salutation: 'Dear Hiring Manager,',
      opening: 'I am writing to apply for the Software Engineer position at Acme Corp.',
      body: ['I have experience in software development.'],
      closing: 'Thank you for considering me for the {{jobTitle}} role.',
      signature: 'Best regards',
    });

    expect(detectUnfilledPlaceholders(content)).toEqual(['jobTitle']);
  });

  it('finds unfilled placeholder in signature', () => {
    const content = createContent({
      salutation: 'Dear Hiring Manager,',
      opening: 'I am writing to apply for the Software Engineer position at Acme Corp.',
      body: ['I have experience in software development.'],
      closing: 'Thank you for considering me for the Software Engineer role.',
      signature: 'Best regards, {{company}}',
    });

    expect(detectUnfilledPlaceholders(content)).toEqual(['company']);
  });

  it('finds unfilled placeholder in body array', () => {
    const content = createContent({
      body: [
        'I am excited about the {{jobTitle}} opportunity at {{company}}.',
        'My experience aligns perfectly with this role.',
      ],
    });

    expect(detectUnfilledPlaceholders(content)).toEqual(['company', 'jobTitle']);
  });
});
