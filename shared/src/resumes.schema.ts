import { z } from 'zod';

export const ResumeSectionSchema = z.object({
  title: z.string().max(200),
  bulletIds: z.array(z.string()).max(100),
  visible: z.boolean().optional(),
  type: z.string().max(100).optional(),
}).strict();

export const CreateResumeSchema = z.object({
  name: z.string().min(1).max(200),
  jobId: z.string().max(255).optional(),
  selectedBullets: z.array(z.string()).max(100).optional(),
  sections: z.array(ResumeSectionSchema).max(50).optional(),
}).strict();

export const UpdateResumeSchema = CreateResumeSchema.partial().extend({
  jobId: z.string().max(255).nullable().optional(),
  isPublic: z.boolean().default(false),
  publicSlug: z.string().optional().nullable(),
}).strict();

export const TogglePublicVisibilitySchema = z.object({
  isPublic: z.boolean(),
}).strict();

export const ResumeSchema = CreateResumeSchema.extend({
  id: z.string(),
  selectedBullets: z.array(z.string()).max(100),
  sections: z.array(ResumeSectionSchema).max(50),
  job: z.object({
    id: z.string(),
    company: z.string(),
    title: z.string(),
  }).optional(),
  isPublic: z.boolean().default(false),
  publicSlug: z.string().optional().nullable(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()),
}).strict();

export type ResumeSection = z.infer<typeof ResumeSectionSchema>;
export type CreateResumeDto = z.infer<typeof CreateResumeSchema>;
export type UpdateResumeDto = z.infer<typeof UpdateResumeSchema>;
export type TogglePublicVisibilityDto = z.infer<typeof TogglePublicVisibilitySchema>;
export type Resume = z.infer<typeof ResumeSchema>;
