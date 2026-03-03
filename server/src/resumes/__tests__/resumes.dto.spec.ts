import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { CreateResumeDto, UpdateResumeDto } from '../resumes.dto';

const validatePayload = async <T extends object>(dto: new () => T, payload: object) => {
  const instance = plainToInstance(dto, payload);
  return validate(instance, {
    whitelist: true,
    forbidNonWhitelisted: true,
  });
};

describe('Resume DTO validation', () => {
  it('accepts visible boolean and optional type on create', async () => {
    const payload = {
      name: 'Resume',
      jobId: 'job-1',
      selectedBullets: ['b-1'],
      sections: [
        {
          title: 'Work History',
          bulletIds: ['wh-1'],
          visible: false,
          type: 'work-history',
        },
      ],
    };

    const errors = await validatePayload(CreateResumeDto, payload);

    expect(errors).toHaveLength(0);
  });

  it('accepts visible boolean and optional type on update', async () => {
    const payload = {
      name: 'Resume',
      sections: [
        {
          title: 'Skills',
          bulletIds: ['b-1'],
          visible: true,
          type: 'skills',
        },
      ],
    };

    const errors = await validatePayload(UpdateResumeDto, payload);

    expect(errors).toHaveLength(0);
  });

  it('rejects malformed visible values', async () => {
    const payload = {
      name: 'Resume',
      sections: [
        {
          title: 'Skills',
          bulletIds: ['b-1'],
          visible: 'yes',
        },
      ],
    };

    const errors = await validatePayload(CreateResumeDto, payload);

    expect(errors.length).toBeGreaterThan(0);
  });

  it('rejects unknown section keys', async () => {
    const payload = {
      name: 'Resume',
      sections: [
        {
          title: 'Skills',
          bulletIds: ['b-1'],
          visible: true,
          unexpected: 'nope',
        },
      ],
    };

    const errors = await validatePayload(CreateResumeDto, payload);

    expect(errors.length).toBeGreaterThan(0);
  });
});
