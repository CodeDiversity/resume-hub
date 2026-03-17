export declare const ALLOWED_TEMPLATE_IDS: readonly ["classic", "modern", "minimal"];
export type TemplateId = (typeof ALLOWED_TEMPLATE_IDS)[number];
export declare const ALLOWED_FONT_FAMILIES: readonly ["Roboto", "Open Sans", "Lato", "Arial"];
export type FontFamily = (typeof ALLOWED_FONT_FAMILIES)[number];
export declare const DEFAULT_TEMPLATE_CONFIG: {
    readonly templateId: "classic";
    readonly themeColor: "#333333";
    readonly fontFamily: "Roboto";
};
export declare function isValidHexColor(color: string): boolean;
export declare function isValidTemplateId(templateId: string): templateId is TemplateId;
export declare function isValidFontFamily(fontFamily: string): fontFamily is FontFamily;
export declare function normalizeTemplateConfig(config: {
    templateId?: string | null;
    themeColor?: string | null;
    fontFamily?: string | null;
}): {
    templateId: TemplateId;
    themeColor: string;
    fontFamily: FontFamily;
};
export interface TemplateConfig {
    templateId: TemplateId;
    themeColor: string;
    fontFamily: FontFamily;
}
