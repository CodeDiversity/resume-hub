import { z } from 'zod';

export const ConfidenceLevelSchema = z.enum(['HIGH', 'MEDIUM', 'LOW']);
export type ConfidenceLevel = z.infer<typeof ConfidenceLevelSchema>;

export const ExtractedFieldSchema = z.object({
  value: z.string(),
  confidence: ConfidenceLevelSchema,
});
export type ExtractedField = z.infer<typeof ExtractedFieldSchema>;

export const KeywordMatchSchema = z.object({
  keyword: z.string(),
  canonicalId: z.string(),
  score: z.number(),
});
export type KeywordMatch = z.infer<typeof KeywordMatchSchema>;

export const ExtractJobResponseSchema = z.object({
  title: ExtractedFieldSchema,
  company: ExtractedFieldSchema,
  location: ExtractedFieldSchema,
  remoteStatus: ExtractedFieldSchema,
  keywords: z.array(KeywordMatchSchema),
});
export type ExtractJobResponse = z.infer<typeof ExtractJobResponseSchema>;

export const ExtractJobDtoSchema = z.object({
  text: z.string().min(10, 'Job description must be at least 10 characters').max(50000, 'Job description must be less than 50000 characters'),
  useAi: z.boolean().optional().default(false),
});
export type ExtractJobDto = z.infer<typeof ExtractJobDtoSchema>;
