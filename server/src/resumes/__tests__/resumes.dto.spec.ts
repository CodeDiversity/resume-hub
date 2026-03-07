import 'reflect-metadata';
import {
  CreateResumeSchema,
  TogglePublicVisibilitySchema,
  UpdateResumeSchema,
} from '@shared/resumes.schema';

const validatePayload = (schema: any, payload: any) => {
  const result = schema.safeParse(payload);
  return result.success ? [] : result.error.issues;
};

describe('Resume DTO validation', () => {
  it('accepts visible boolean and optional type on create', () => {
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

    const errors = validatePayload(CreateResumeSchema, payload);

    expect(errors).toHaveLength(0);
  });

  it('accepts visible boolean and optional type on update', () => {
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

    const errors = validatePayload(UpdateResumeSchema, payload);

    expect(errors).toHaveLength(0);
  });

  it('rejects malformed visible values', () => {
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

    const errors = validatePayload(CreateResumeSchema, payload);

    expect(errors.length).toBeGreaterThan(0);
  });

  it('rejects unknown section keys', () => {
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

    const errors = validatePayload(CreateResumeSchema, payload);

    expect(errors.length).toBeGreaterThan(0);
  });

  it('accepts strict toggle visibility payloads', () => {
    const errors = validatePayload(TogglePublicVisibilitySchema, { isPublic: true });
    expect(errors).toHaveLength(0);
  });

  it('rejects unknown toggle visibility keys', () => {
    const errors = validatePayload(TogglePublicVisibilitySchema, {
      isPublic: true,
      unexpected: 'nope',
    });
    expect(errors.length).toBeGreaterThan(0);
  });
});
