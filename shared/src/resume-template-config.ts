/**
 * Shared template configuration contract for resume styling.
 * Exports allowed values, defaults, and normalization helpers.
 */

// Allowed template IDs
export const ALLOWED_TEMPLATE_IDS = ['classic', 'modern', 'minimal', 'two-column', 'executive', 'bold'] as const;
export type TemplateId = (typeof ALLOWED_TEMPLATE_IDS)[number];

// Allowed font families (ATS-safe fonts)
export const ALLOWED_FONT_FAMILIES = ['Roboto', 'Open Sans', 'Lato', 'Arial', 'Inter', 'Source Sans 3', 'Lora', 'Montserrat'] as const;
export type FontFamily = (typeof ALLOWED_FONT_FAMILIES)[number];

// Default styling package
export const DEFAULT_TEMPLATE_CONFIG = {
  templateId: 'classic',
  themeColor: '#333333',
  fontFamily: 'Roboto',
} as const;

/**
 * Validates if a string is a valid hex color (#RRGGBB format)
 */
export function isValidHexColor(color: string): boolean {
  return /^#(?:[0-9A-Fa-f]{6})$/.test(color);
}

/**
 * Validates if a template ID is in the allowed list
 */
export function isValidTemplateId(templateId: string): templateId is TemplateId {
  return (ALLOWED_TEMPLATE_IDS as readonly string[]).includes(templateId);
}

/**
 * Validates if a font family is in the allowed list
 */
export function isValidFontFamily(fontFamily: string): fontFamily is FontFamily {
  return (ALLOWED_FONT_FAMILIES as readonly string[]).includes(fontFamily);
}

/**
 * Normalizes a template configuration object.
 * Invalid or missing values fall back to defaults.
 */
export function normalizeTemplateConfig(config: {
  templateId?: string | null;
  themeColor?: string | null;
  fontFamily?: string | null;
}): {
  templateId: TemplateId;
  themeColor: string;
  fontFamily: FontFamily;
} {
  const normalizedThemeColor = isValidHexColor(config.themeColor ?? '')
    ? config.themeColor as string
    : DEFAULT_TEMPLATE_CONFIG.themeColor;

  return {
    templateId: isValidTemplateId(config.templateId ?? '')
      ? config.templateId as TemplateId
      : DEFAULT_TEMPLATE_CONFIG.templateId,
    themeColor: normalizedThemeColor,
    fontFamily: isValidFontFamily(config.fontFamily ?? '')
      ? config.fontFamily as FontFamily
      : DEFAULT_TEMPLATE_CONFIG.fontFamily,
  };
}

/**
 * Type for template configuration returned from API
 */
export interface TemplateConfig {
  templateId: TemplateId;
  themeColor: string;
  fontFamily: FontFamily;
}
