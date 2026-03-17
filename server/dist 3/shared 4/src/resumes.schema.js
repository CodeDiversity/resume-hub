"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResumeSchema = exports.TogglePublicVisibilitySchema = exports.UpdateResumeSchema = exports.CreateResumeSchema = exports.ResumeTemplateConfigSchema = exports.ResumeSectionSchema = void 0;
const zod_1 = require("zod");
const resume_template_config_1 = require("./resume-template-config");
exports.ResumeSectionSchema = zod_1.z.object({
    title: zod_1.z.string().max(200),
    bulletIds: zod_1.z.array(zod_1.z.string()).max(100),
    visible: zod_1.z.boolean().optional(),
    type: zod_1.z.string().max(100).optional(),
}).strict();
exports.ResumeTemplateConfigSchema = zod_1.z.object({
    templateId: zod_1.z.enum(resume_template_config_1.ALLOWED_TEMPLATE_IDS),
    themeColor: zod_1.z.string().refine(resume_template_config_1.isValidHexColor, { message: 'Invalid hex color format' }),
    fontFamily: zod_1.z.enum(resume_template_config_1.ALLOWED_FONT_FAMILIES),
});
exports.CreateResumeSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(200),
    jobId: zod_1.z.string().max(255).optional(),
    selectedBullets: zod_1.z.array(zod_1.z.string()).max(100).optional(),
    sections: zod_1.z.array(exports.ResumeSectionSchema).max(50).optional(),
    templateId: zod_1.z.enum(resume_template_config_1.ALLOWED_TEMPLATE_IDS).optional(),
    themeColor: zod_1.z.string().refine(resume_template_config_1.isValidHexColor, { message: 'Invalid hex color format' }).optional(),
    fontFamily: zod_1.z.enum(resume_template_config_1.ALLOWED_FONT_FAMILIES).optional(),
    headerDisplayName: zod_1.z.string().max(200).nullable().optional(),
    headerTitle: zod_1.z.string().max(200).nullable().optional(),
    headerEmail: zod_1.z.string().email().max(255).nullable().optional(),
    headerPhone: zod_1.z.string().max(50).nullable().optional(),
    headerLinkedIn: zod_1.z.string().max(255).nullable().optional(),
    headerWebsite: zod_1.z.string().max(255).nullable().optional(),
    headerLocation: zod_1.z.string().max(255).nullable().optional(),
}).strict();
exports.UpdateResumeSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(200).optional(),
    jobId: zod_1.z.string().max(255).nullable().optional(),
    selectedBullets: zod_1.z.array(zod_1.z.string()).max(100).optional(),
    sections: zod_1.z.array(exports.ResumeSectionSchema).max(50).optional(),
    isPublic: zod_1.z.boolean().default(false),
    publicSlug: zod_1.z.string().optional().nullable(),
    templateId: zod_1.z.enum(resume_template_config_1.ALLOWED_TEMPLATE_IDS).optional(),
    themeColor: zod_1.z.string().refine(resume_template_config_1.isValidHexColor, { message: 'Invalid hex color format' }).optional(),
    fontFamily: zod_1.z.enum(resume_template_config_1.ALLOWED_FONT_FAMILIES).optional(),
    headerDisplayName: zod_1.z.string().max(200).nullable().optional(),
    headerTitle: zod_1.z.string().max(200).nullable().optional(),
    headerEmail: zod_1.z.string().email().max(255).nullable().optional(),
    headerPhone: zod_1.z.string().max(50).nullable().optional(),
    headerLinkedIn: zod_1.z.string().max(255).nullable().optional(),
    headerWebsite: zod_1.z.string().max(255).nullable().optional(),
    headerLocation: zod_1.z.string().max(255).nullable().optional(),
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
    templateId: zod_1.z.enum(resume_template_config_1.ALLOWED_TEMPLATE_IDS).default(resume_template_config_1.DEFAULT_TEMPLATE_CONFIG.templateId),
    themeColor: zod_1.z.string().default(resume_template_config_1.DEFAULT_TEMPLATE_CONFIG.themeColor),
    fontFamily: zod_1.z.enum(resume_template_config_1.ALLOWED_FONT_FAMILIES).default(resume_template_config_1.DEFAULT_TEMPLATE_CONFIG.fontFamily),
    headerDisplayName: zod_1.z.string().max(200).nullable().optional(),
    headerTitle: zod_1.z.string().max(200).nullable().optional(),
    headerEmail: zod_1.z.string().email().max(255).nullable().optional(),
    headerPhone: zod_1.z.string().max(50).nullable().optional(),
    headerLinkedIn: zod_1.z.string().max(255).nullable().optional(),
    headerWebsite: zod_1.z.string().max(255).nullable().optional(),
    headerLocation: zod_1.z.string().max(255).nullable().optional(),
    createdAt: zod_1.z.date().or(zod_1.z.string()),
    updatedAt: zod_1.z.date().or(zod_1.z.string()),
}).strict();
//# sourceMappingURL=resumes.schema.js.map