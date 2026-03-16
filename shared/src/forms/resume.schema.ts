import { z } from 'zod';

// Common date validation helper
const dateString = z.string().min(1, 'Date is required');

// Date range validation - checks that end date is >= start date
const dateRangeRefinement = (data: { startDate?: string; endDate?: string | null; isCurrent?: boolean }) => {
  if (data.isCurrent) return true;
  if (!data.startDate || !data.endDate) return true;
  return new Date(data.endDate) >= new Date(data.startDate);
};

export const WorkHistorySchema = z.object({
  company: z.string().min(1, 'Company is required').max(200, 'Company must be less than 200 characters'),
  title: z.string().min(1, 'Job title is required').max(200, 'Title must be less than 200 characters'),
  startDate: dateString,
  endDate: z.string().optional().nullable(),
  isCurrent: z.boolean().optional(),
  location: z.string().max(200, 'Location must be less than 200 characters').optional(),
  description: z.string().max(5000, 'Description must be less than 5000 characters').optional(),
}).refine(dateRangeRefinement, {
  message: 'End date must be on or after start date',
  path: ['endDate'],
});

export const ProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(200, 'Name must be less than 200 characters'),
  description: z.string().max(5000, 'Description must be less than 5000 characters').optional(),
  startDate: dateString,
  endDate: z.string().optional().nullable(),
  isCurrent: z.boolean().optional(),
  url: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  highlights: z.array(z.string()).optional(),
}).refine(dateRangeRefinement, {
  message: 'End date must be on or after start date',
  path: ['endDate'],
});

export const EducationSchema = z.object({
  institution: z.string().min(1, 'Institution is required').max(200, 'Institution must be less than 200 characters'),
  degree: z.string().min(1, 'Degree is required').max(200, 'Degree must be less than 200 characters'),
  fieldOfStudy: z.string().min(1, 'Field of study is required').max(200, 'Field of study must be less than 200 characters'),
  startDate: dateString,
  endDate: z.string().optional().nullable(),
  isCurrent: z.boolean().optional(),
  gpa: z.number().min(0).max(4.0).optional(),
  honors: z.string().max(200, 'Honors must be less than 200 characters').optional(),
  description: z.string().max(5000, 'Description must be less than 5000 characters').optional(),
}).refine(dateRangeRefinement, {
  message: 'End date must be on or after start date',
  path: ['endDate'],
});

export const TrainingSchema = z.object({
  courseName: z.string().min(1, 'Course name is required').max(200, 'Course name must be less than 200 characters'),
  provider: z.string().min(1, 'Provider is required').max(200, 'Provider must be less than 200 characters'),
  startDate: dateString,
  endDate: z.string().optional().nullable(),
  isCurrent: z.boolean().optional(),
  credential: z.string().max(200, 'Credential must be less than 200 characters').optional(),
  description: z.string().max(5000, 'Description must be less than 5000 characters').optional(),
}).refine(dateRangeRefinement, {
  message: 'End date must be on or after start date',
  path: ['endDate'],
});

// DTO types inferred from schemas
export type WorkHistoryDto = z.infer<typeof WorkHistorySchema>;
export type ProjectDto = z.infer<typeof ProjectSchema>;
export type EducationDto = z.infer<typeof EducationSchema>;
export type TrainingDto = z.infer<typeof TrainingSchema>;
