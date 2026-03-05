import { createZodDto } from 'nestjs-zod';
import { CreateResumeSchema, UpdateResumeSchema } from '@shared/resumes.schema';

export class CreateResumeDto extends createZodDto(CreateResumeSchema) {}
export class UpdateResumeDto extends createZodDto(UpdateResumeSchema) {}
