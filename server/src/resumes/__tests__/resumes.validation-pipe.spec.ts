import { ZodValidationPipe } from 'nestjs-zod';
import { CreateResumeDto } from '../resumes.dto';

describe('Resumes ValidationPipe contract', () => {
  const pipe = new ZodValidationPipe();

  it('accepts valid create payload with name field', async () => {
    const payload = {
      name: 'test',
      jobId: 'job-1',
      selectedBullets: ['bullet-1'],
      sections: [
        {
          title: 'Work History',
          bulletIds: ['bullet-1'],
          visible: true,
          type: 'work-history',
        },
      ],
    };

    expect(
      pipe.transform(payload, {
        type: 'body',
        metatype: CreateResumeDto,
      }),
    ).toEqual(payload);
  });

  it('rejects unknown properties', () => {
    const payload = {
      name: 'test',
      unknown: 'nope',
    };

    expect(() =>
      pipe.transform(payload, {
        type: 'body',
        metatype: CreateResumeDto,
      }),
    ).toThrow('Validation failed');
  });
});
