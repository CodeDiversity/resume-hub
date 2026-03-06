import {
  CreateResumeSchema,
  TogglePublicVisibilitySchema,
  UpdateResumeSchema,
} from '@shared/resumes.schema';
import { createZodDto } from 'nestjs-zod';

export class CreateResumeDto extends createZodDto(CreateResumeSchema) {}

export class UpdateResumeDto extends createZodDto(UpdateResumeSchema) {}

export class TogglePublicVisibilityDto extends createZodDto(TogglePublicVisibilitySchema) {}
