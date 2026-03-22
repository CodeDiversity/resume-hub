import { z } from 'zod';

// Job validation schema
export const JobSchema = z.object({
  company: z.string().min(1, 'Company is required').max(200, 'Company must be under 200 characters'),
  title: z.string().min(1, 'Title is required').max(200, 'Title must be under 200 characters'),
  location: z.string().max(200).optional(),
  remoteStatus: z.enum(['REMOTE', 'HYBRID', 'ONSITE']).optional(),
  jobDescription: z.string().max(50000).optional(),
  jobUrl: z.string().url('Invalid URL format').max(2000).optional().or(z.literal('')),
  dateFound: z.string().min(1, 'Date found is required'),
});

// Application validation schema
export const ApplicationSchema = z.object({
  jobId: z.string().min(1, 'Job is required'),
  resumeId: z.string().optional(),
  coverLetterId: z.string().optional(),
  stage: z.enum(['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED', 'GHOSTED'], {
    errorMap: () => ({ message: 'Stage is required' }),
  }),
  notes: z.string().optional(),
  appliedDate: z.string().min(1, 'Applied date is required'),
});

// Interview validation schema
export const InterviewSchema = z.object({
  applicationId: z.string().min(1, 'Application is required'),
  type: z.enum(['PHONE', 'VIDEO', 'ONSITE', 'TECHNICAL', 'BEHAVIORAL', 'PANEL'], {
    errorMap: () => ({ message: 'Interview type is required' }),
  }),
  interviewer: z.string().min(1, 'Interviewer name is required'),
  interviewerEmail: z.string().email('Invalid email format').optional().or(z.literal('')),
  scheduledDate: z.string().min(1, 'Scheduled date is required'),
  outcome: z.enum(['PENDING', 'PASSED', 'FAILED', 'WITHDRAWN']).optional(),
  notes: z.string().optional(),
});

export type JobDto = z.infer<typeof JobSchema>;
export type ApplicationDto = z.infer<typeof ApplicationSchema>;
export type InterviewDto = z.infer<typeof InterviewSchema>;
