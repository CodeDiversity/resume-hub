import { z } from 'zod';
import {
  ALLOWED_TEMPLATE_IDS,
  ALLOWED_FONT_FAMILIES,
  isValidHexColor,
  DEFAULT_TEMPLATE_CONFIG,
} from './resume-template-config';

export const ResumeSectionSchema = z.object({
  title: z.string().max(200),
  bulletIds: z.array(z.string()).max(100),
  visible: z.boolean().optional(),
  type: z.string().max(100).optional(),
}).strict();

// Template configuration schemas
export const ResumeTemplateConfigSchema = z.object({
  templateId: z.enum(ALLOWED_TEMPLATE_IDS),
  themeColor: z.string().refine(isValidHexColor, { message: 'Invalid hex color format' }),
  fontFamily: z.enum(ALLOWED_FONT_FAMILIES),
});

export const CreateResumeSchema = z.object({
  name: z.string().min(1).max(200),
  jobId: z.string().max(255).optional(),
  selectedBullets: z.array(z.string()).max(100).optional(),
  sections: z.array(ResumeSectionSchema).max(50).optional(),
  // Template configuration fields (optional for backward compatibility)
  templateId: z.enum(ALLOWED_TEMPLATE_IDS).optional(),
  themeColor: z.string().refine(isValidHexColor, { message: 'Invalid hex color format' }).optional(),
  fontFamily: z.enum(ALLOWED_FONT_FAMILIES).optional(),
  // Header fields
  headerDisplayName: z.string().max(200).nullable().optional(),
  headerTitle: z.string().max(200).nullable().optional(),
  headerEmail: z.string().email().max(255).nullable().optional(),
  headerPhone: z.string().max(50).nullable().optional(),
  headerLinkedIn: z.string().max(255).nullable().optional(),
  headerWebsite: z.string().max(255).nullable().optional(),
  headerLocation: z.string().max(255).nullable().optional(),
}).strict();

// Rebuild UpdateResumeSchema from scratch to avoid strict() + partial() + extend() issues
export const UpdateResumeSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  jobId: z.string().max(255).nullable().optional(),
  selectedBullets: z.array(z.string()).max(100).optional(),
  sections: z.array(ResumeSectionSchema).max(50).optional(),
  isPublic: z.boolean().default(false),
  publicSlug: z.string().optional().nullable(),
  templateId: z.enum(ALLOWED_TEMPLATE_IDS).optional(),
  themeColor: z.string().refine(isValidHexColor, { message: 'Invalid hex color format' }).optional(),
  fontFamily: z.enum(ALLOWED_FONT_FAMILIES).optional(),
  // Header fields
  headerDisplayName: z.string().max(200).nullable().optional(),
  headerTitle: z.string().max(200).nullable().optional(),
  headerEmail: z.string().email().max(255).nullable().optional(),
  headerPhone: z.string().max(50).nullable().optional(),
  headerLinkedIn: z.string().max(255).nullable().optional(),
  headerWebsite: z.string().max(255).nullable().optional(),
  headerLocation: z.string().max(255).nullable().optional(),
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
  templateId: z.enum(ALLOWED_TEMPLATE_IDS).default(DEFAULT_TEMPLATE_CONFIG.templateId),
  themeColor: z.string().default(DEFAULT_TEMPLATE_CONFIG.themeColor),
  fontFamily: z.enum(ALLOWED_FONT_FAMILIES).default(DEFAULT_TEMPLATE_CONFIG.fontFamily),
  // Header fields
  headerDisplayName: z.string().max(200).nullable().optional(),
  headerTitle: z.string().max(200).nullable().optional(),
  headerEmail: z.string().email().max(255).nullable().optional(),
  headerPhone: z.string().max(50).nullable().optional(),
  headerLinkedIn: z.string().max(255).nullable().optional(),
  headerWebsite: z.string().max(255).nullable().optional(),
  headerLocation: z.string().max(255).nullable().optional(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()),
}).strict();

export type ResumeSection = z.infer<typeof ResumeSectionSchema>;
export type ResumeTemplateConfig = z.infer<typeof ResumeTemplateConfigSchema>;
export type CreateResumeDto = z.infer<typeof CreateResumeSchema>;
export type UpdateResumeDto = z.infer<typeof UpdateResumeSchema>;
export type TogglePublicVisibilityDto = z.infer<typeof TogglePublicVisibilitySchema>;
export type Resume = z.infer<typeof ResumeSchema>;
