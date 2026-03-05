import { ValidationPipe } from '@nestjs/common';
import { CreateResumeDto } from '../resumes.dto';

describe('Resumes ValidationPipe contract', () => {
  const pipe = new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });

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

    await expect(
      pipe.transform(payload, {
        type: 'body',
        metatype: CreateResumeDto,
      }),
    ).resolves.toEqual(payload);
  });

  it('rejects unknown properties', async () => {
    const payload = {
      name: 'test',
      unknown: 'nope',
    };

    await expect(
      pipe.transform(payload, {
        type: 'body',
        metatype: CreateResumeDto,
      }),
    ).rejects.toMatchObject({
      response: expect.objectContaining({
        message: expect.arrayContaining([
          expect.stringMatching(/property unknown should not exist/i),
        ]),
      }),
    });
  });
});
