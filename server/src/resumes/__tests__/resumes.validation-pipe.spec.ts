import 'reflect-metadata';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { CreateResumeDto, ResumeSectionDto } from '../resumes.dto';

describe('Resumes DTO validation', () => {
  describe('CreateResumeDto', () => {
    it('should validate a valid create payload', async () => {
      const dto = plainToInstance(CreateResumeDto, {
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
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should require name field', async () => {
      const dto = plainToInstance(CreateResumeDto, {
        jobId: 'job-1',
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('name');
    });
  });

  describe('ResumeSectionDto', () => {
    it('should validate a valid section', async () => {
      const dto = plainToInstance(ResumeSectionDto, {
        title: 'Work History',
        bulletIds: ['bullet-1'],
        visible: true,
        type: 'work-history',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should require bulletIds field', async () => {
      const dto = plainToInstance(ResumeSectionDto, {
        title: 'Work History',
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('bulletIds');
    });

    it('should require title field', async () => {
      const dto = plainToInstance(ResumeSectionDto, {
        bulletIds: ['bullet-1'],
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('title');
    });
  });
});
