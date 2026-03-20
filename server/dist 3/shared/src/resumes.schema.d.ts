import { z } from 'zod';
export declare const ResumeSectionSchema: z.ZodObject<{
    title: z.ZodString;
    bulletIds: z.ZodArray<z.ZodString>;
    visible: z.ZodOptional<z.ZodBoolean>;
    type: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
export declare const ResumeTemplateConfigSchema: z.ZodObject<{
    templateId: z.ZodEnum<{
        classic: "classic";
        modern: "modern";
        minimal: "minimal";
    }>;
    themeColor: z.ZodString;
    fontFamily: z.ZodEnum<{
        Roboto: "Roboto";
        "Open Sans": "Open Sans";
        Lato: "Lato";
        Arial: "Arial";
    }>;
}, z.core.$strip>;
export declare const CreateResumeSchema: z.ZodObject<{
    name: z.ZodString;
    jobId: z.ZodOptional<z.ZodString>;
    selectedBullets: z.ZodOptional<z.ZodArray<z.ZodString>>;
    sections: z.ZodOptional<z.ZodArray<z.ZodObject<{
        title: z.ZodString;
        bulletIds: z.ZodArray<z.ZodString>;
        visible: z.ZodOptional<z.ZodBoolean>;
        type: z.ZodOptional<z.ZodString>;
    }, z.core.$strict>>>;
    templateId: z.ZodOptional<z.ZodEnum<{
        classic: "classic";
        modern: "modern";
        minimal: "minimal";
    }>>;
    themeColor: z.ZodOptional<z.ZodString>;
    fontFamily: z.ZodOptional<z.ZodEnum<{
        Roboto: "Roboto";
        "Open Sans": "Open Sans";
        Lato: "Lato";
        Arial: "Arial";
    }>>;
    headerDisplayName: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    headerTitle: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    headerEmail: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    headerPhone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    headerLinkedIn: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    headerWebsite: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    headerLocation: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, z.core.$strict>;
export declare const UpdateResumeSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    jobId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    selectedBullets: z.ZodOptional<z.ZodArray<z.ZodString>>;
    sections: z.ZodOptional<z.ZodArray<z.ZodObject<{
        title: z.ZodString;
        bulletIds: z.ZodArray<z.ZodString>;
        visible: z.ZodOptional<z.ZodBoolean>;
        type: z.ZodOptional<z.ZodString>;
    }, z.core.$strict>>>;
    isPublic: z.ZodDefault<z.ZodBoolean>;
    publicSlug: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    templateId: z.ZodOptional<z.ZodEnum<{
        classic: "classic";
        modern: "modern";
        minimal: "minimal";
    }>>;
    themeColor: z.ZodOptional<z.ZodString>;
    fontFamily: z.ZodOptional<z.ZodEnum<{
        Roboto: "Roboto";
        "Open Sans": "Open Sans";
        Lato: "Lato";
        Arial: "Arial";
    }>>;
    headerDisplayName: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    headerTitle: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    headerEmail: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    headerPhone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    headerLinkedIn: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    headerWebsite: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    headerLocation: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, z.core.$strict>;
export declare const TogglePublicVisibilitySchema: z.ZodObject<{
    isPublic: z.ZodBoolean;
}, z.core.$strict>;
export declare const ResumeSchema: z.ZodObject<{
    name: z.ZodString;
    jobId: z.ZodOptional<z.ZodString>;
    id: z.ZodString;
    selectedBullets: z.ZodArray<z.ZodString>;
    sections: z.ZodArray<z.ZodObject<{
        title: z.ZodString;
        bulletIds: z.ZodArray<z.ZodString>;
        visible: z.ZodOptional<z.ZodBoolean>;
        type: z.ZodOptional<z.ZodString>;
    }, z.core.$strict>>;
    job: z.ZodOptional<z.ZodObject<{
        id: z.ZodString;
        company: z.ZodString;
        title: z.ZodString;
    }, z.core.$strip>>;
    isPublic: z.ZodDefault<z.ZodBoolean>;
    publicSlug: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    templateId: z.ZodDefault<z.ZodEnum<{
        classic: "classic";
        modern: "modern";
        minimal: "minimal";
    }>>;
    themeColor: z.ZodDefault<z.ZodString>;
    fontFamily: z.ZodDefault<z.ZodEnum<{
        Roboto: "Roboto";
        "Open Sans": "Open Sans";
        Lato: "Lato";
        Arial: "Arial";
    }>>;
    headerDisplayName: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    headerTitle: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    headerEmail: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    headerPhone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    headerLinkedIn: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    headerWebsite: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    headerLocation: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    createdAt: z.ZodUnion<[z.ZodDate, z.ZodString]>;
    updatedAt: z.ZodUnion<[z.ZodDate, z.ZodString]>;
}, z.core.$strict>;
export type ResumeSection = z.infer<typeof ResumeSectionSchema>;
export type ResumeTemplateConfig = z.infer<typeof ResumeTemplateConfigSchema>;
export type CreateResumeDto = z.infer<typeof CreateResumeSchema>;
export type UpdateResumeDto = z.infer<typeof UpdateResumeSchema>;
export type TogglePublicVisibilityDto = z.infer<typeof TogglePublicVisibilitySchema>;
export type Resume = z.infer<typeof ResumeSchema>;
