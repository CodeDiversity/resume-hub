import { createZodDto } from 'nestjs-zod';
import { CreateResumeSchema, UpdateResumeSchema } from '@shared/resumes.schema';
import { z } from 'zod';

const TogglePublicVisibilitySchema = z.object({
  isPublic: z.boolean(),
}).strict();

export class CreateResumeDto extends createZodDto(CreateResumeSchema) {}
export class UpdateResumeDto extends createZodDto(UpdateResumeSchema) {}
export class TogglePublicVisibilityDto extends createZodDto(TogglePublicVisibilitySchema) {}
