import { z } from 'zod';
export declare const BulletRewriteRequestSchema: z.ZodObject<{
    bulletId: z.ZodString;
    originalText: z.ZodString;
    jobId: z.ZodOptional<z.ZodString>;
    jobContext: z.ZodOptional<z.ZodString>;
    draftContext: z.ZodOptional<z.ZodString>;
    toneHints: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
export type BulletRewriteRequest = z.infer<typeof BulletRewriteRequestSchema>;
export declare const RewriteSuccessSchema: z.ZodObject<{
    variant: z.ZodLiteral<"rewrite">;
    bulletId: z.ZodString;
    rewrittenText: z.ZodString;
    improvements: z.ZodArray<z.ZodString>;
    confidence: z.ZodEnum<{
        high: "high";
        medium: "medium";
        low: "low";
    }>;
}, z.core.$strict>;
export type RewriteSuccess = z.infer<typeof RewriteSuccessSchema>;
export declare const NeedsMoreDetailSchema: z.ZodObject<{
    variant: z.ZodLiteral<"needs_more_detail">;
    bulletId: z.ZodString;
    message: z.ZodString;
    missingDetails: z.ZodArray<z.ZodString>;
    confidence: z.ZodLiteral<"low">;
}, z.core.$strict>;
export type NeedsMoreDetail = z.infer<typeof NeedsMoreDetailSchema>;
export declare const BulletRewriteResponseSchema: z.ZodUnion<readonly [z.ZodObject<{
    variant: z.ZodLiteral<"rewrite">;
    bulletId: z.ZodString;
    rewrittenText: z.ZodString;
    improvements: z.ZodArray<z.ZodString>;
    confidence: z.ZodEnum<{
        high: "high";
        medium: "medium";
        low: "low";
    }>;
}, z.core.$strict>, z.ZodObject<{
    variant: z.ZodLiteral<"needs_more_detail">;
    bulletId: z.ZodString;
    message: z.ZodString;
    missingDetails: z.ZodArray<z.ZodString>;
    confidence: z.ZodLiteral<"low">;
}, z.core.$strict>]>;
export type BulletRewriteResponse = z.infer<typeof BulletRewriteResponseSchema>;
