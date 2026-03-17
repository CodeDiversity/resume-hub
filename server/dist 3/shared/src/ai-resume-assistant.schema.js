"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BulletRewriteResponseSchema = exports.NeedsMoreDetailSchema = exports.RewriteSuccessSchema = exports.BulletRewriteRequestSchema = void 0;
const zod_1 = require("zod");
exports.BulletRewriteRequestSchema = zod_1.z.object({
    bulletId: zod_1.z.string(),
    originalText: zod_1.z.string().min(1).max(500),
    jobId: zod_1.z.string().optional(),
    jobContext: zod_1.z.string().optional(),
    draftContext: zod_1.z.string().optional(),
    toneHints: zod_1.z.string().optional(),
}).strict();
exports.RewriteSuccessSchema = zod_1.z.object({
    variant: zod_1.z.literal('rewrite'),
    bulletId: zod_1.z.string(),
    rewrittenText: zod_1.z.string(),
    improvements: zod_1.z.array(zod_1.z.string()),
    confidence: zod_1.z.enum(['high', 'medium', 'low']),
}).strict();
exports.NeedsMoreDetailSchema = zod_1.z.object({
    variant: zod_1.z.literal('needs_more_detail'),
    bulletId: zod_1.z.string(),
    message: zod_1.z.string(),
    missingDetails: zod_1.z.array(zod_1.z.string()),
    confidence: zod_1.z.literal('low'),
}).strict();
exports.BulletRewriteResponseSchema = zod_1.z.union([
    exports.RewriteSuccessSchema,
    exports.NeedsMoreDetailSchema,
]);
//# sourceMappingURL=ai-resume-assistant.schema.js.map