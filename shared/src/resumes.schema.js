"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResumeSchema = exports.TogglePublicVisibilitySchema = exports.UpdateResumeSchema = exports.CreateResumeSchema = exports.ResumeSectionSchema = void 0;
const zod_1 = require("zod");
exports.ResumeSectionSchema = zod_1.z.object({
    title: zod_1.z.string().max(200),
    bulletIds: zod_1.z.array(zod_1.z.string()).max(100),
    visible: zod_1.z.boolean().optional(),
    type: zod_1.z.string().max(100).optional(),
}).strict();
exports.CreateResumeSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(200),
    jobId: zod_1.z.string().max(255).optional(),
    selectedBullets: zod_1.z.array(zod_1.z.string()).max(100).optional(),
    sections: zod_1.z.array(exports.ResumeSectionSchema).max(50).optional(),
}).strict();
exports.UpdateResumeSchema = exports.CreateResumeSchema.partial().extend({
    jobId: zod_1.z.string().max(255).nullable().optional(),
    isPublic: zod_1.z.boolean().default(false),
    publicSlug: zod_1.z.string().optional().nullable(),
}).strict();
exports.TogglePublicVisibilitySchema = zod_1.z.object({
    isPublic: zod_1.z.boolean(),
}).strict();
exports.ResumeSchema = exports.CreateResumeSchema.extend({
    id: zod_1.z.string(),
    selectedBullets: zod_1.z.array(zod_1.z.string()).max(100),
    sections: zod_1.z.array(exports.ResumeSectionSchema).max(50),
    job: zod_1.z.object({
        id: zod_1.z.string(),
        company: zod_1.z.string(),
        title: zod_1.z.string(),
    }).optional(),
    isPublic: zod_1.z.boolean().default(false),
    publicSlug: zod_1.z.string().optional().nullable(),
    createdAt: zod_1.z.date().or(zod_1.z.string()),
    updatedAt: zod_1.z.date().or(zod_1.z.string()),
}).strict();
//# sourceMappingURL=resumes.schema.js.map
