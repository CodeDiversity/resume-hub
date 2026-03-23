import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { ExtractKeywordsDto } from '../dto/extract-keywords.dto';
import { GenerateDraftDto } from '../dto/generate-draft.dto';
import { CoverLetterContentDto } from '../../cover-letter-templates/dto/cover-letter-content.dto';

describe('ExtractKeywordsDto', () => {
  it('accepts valid job description', async () => {
    const dto = plainToInstance(ExtractKeywordsDto, {
      jobDescription: 'We are looking for a software engineer with TypeScript and React experience.',
    });

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('rejects non-string job description', async () => {
    const dto = plainToInstance(ExtractKeywordsDto, {
      jobDescription: 123,
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('jobDescription');
  });

  it('rejects job description exceeding max length', async () => {
    const dto = plainToInstance(ExtractKeywordsDto, {
      jobDescription: 'a'.repeat(10001),
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('jobDescription');
  });
});

describe('GenerateDraftDto', () => {
  const validTemplateBlocks: CoverLetterContentDto = {
    salutation: 'Dear Hiring Manager,',
    opening: 'I am excited to apply.',
    body: ['I have experience in...'],
    closing: 'Thank you.',
    signature: 'Best regards',
  };

  it('accepts valid generate draft request', async () => {
    const dto = plainToInstance(GenerateDraftDto, {
      jobTitle: 'Software Engineer',
      company: 'Acme Corp',
      jobDescription: 'We are looking for a software engineer.',
      templateBlocks: validTemplateBlocks,
    });

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('accepts optional resume bullets', async () => {
    const dto = plainToInstance(GenerateDraftDto, {
      jobTitle: 'Software Engineer',
      company: 'Acme Corp',
      jobDescription: 'We are looking for a software engineer.',
      templateBlocks: validTemplateBlocks,
      resumeBullets: ['Led a team', 'Delivered projects'],
    });

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('rejects missing required fields', async () => {
    const dto = plainToInstance(GenerateDraftDto, {
      jobTitle: 'Software Engineer',
      // missing company, jobDescription, templateBlocks
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('rejects job description exceeding max length', async () => {
    const dto = plainToInstance(GenerateDraftDto, {
      jobTitle: 'Software Engineer',
      company: 'Acme Corp',
      jobDescription: 'a'.repeat(10001),
      templateBlocks: validTemplateBlocks,
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('jobDescription');
  });
});
