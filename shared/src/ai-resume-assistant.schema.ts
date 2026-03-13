import { z } from 'zod';

/**
 * Request schema for AI bullet rewrite
 */
export const BulletRewriteRequestSchema = z.object({
  bulletId: z.string(),
  originalText: z.string().min(1).max(500),
  jobId: z.string().optional(),
  jobContext: z.string().optional(),
  draftContext: z.string().optional(),
  toneHints: z.string().optional(),
}).strict();

export type BulletRewriteRequest = z.infer<typeof BulletRewriteRequestSchema>;

/**
 * Response variant: successful rewrite
 */
export const RewriteSuccessSchema = z.object({
  variant: z.literal('rewrite'),
  bulletId: z.string(),
  rewrittenText: z.string(),
  improvements: z.array(z.string()),
  confidence: z.enum(['high', 'medium', 'low']),
}).strict();

export type RewriteSuccess = z.infer<typeof RewriteSuccessSchema>;

/**
 * Response variant: needs more detail
 */
export const NeedsMoreDetailSchema = z.object({
  variant: z.literal('needs_more_detail'),
  bulletId: z.string(),
  message: z.string(),
  missingDetails: z.array(z.string()),
  confidence: z.literal('low'),
}).strict();

export type NeedsMoreDetail = z.infer<typeof NeedsMoreDetailSchema>;

/**
 * Unified response schema - one of the variants
 */
export const BulletRewriteResponseSchema = z.union([
  RewriteSuccessSchema,
  NeedsMoreDetailSchema,
]);

export type BulletRewriteResponse = z.infer<typeof BulletRewriteResponseSchema>;
