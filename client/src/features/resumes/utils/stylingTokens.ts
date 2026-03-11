/**
 * Unified Styling Tokens
 *
 * Provides normalized tokens for colors, typography, and spacing
 * that work consistently across both HTML and PDF rendering contexts.
 */

export interface StylingTokens {
  // Color tokens
  primaryColor: string;
  primaryColorHex: string;
  textColor: string;
  textColorHex: string;
  backgroundColor: string;
  accentColor: string;

  // Typography tokens
  fontFamily: string;
  headingFont: string;
  bodyFont: string;
  fontSizeXs: string;
  fontSizeSm: string;
  fontSizeBase: string;
  fontSizeLg: string;
  fontSizeXl: string;
  fontSize2xl: string;
  fontSize3xl: string;
  fontSize4xl: string;

  // Spacing tokens
  spacingXs: string;
  spacingSm: string;
  spacingMd: string;
  spacingLg: string;
  spacingXl: string;
  spacing2xl: string;

  // Line height
  lineHeightTight: number;
  lineHeightNormal: number;
  lineHeightRelaxed: number;
}

// Font family mappings
const FONT_MAPPINGS: Record<string, { heading: string; body: string }> = {
  Roboto: { heading: 'Roboto', body: 'Roboto' },
  Inter: { heading: 'Inter', body: 'Inter' },
  Open_Sans: { heading: 'Open Sans', body: 'Open Sans' },
  Lato: { heading: 'Lato', body: 'Lato' },
  Montserrat: { heading: 'Montserrat', body: 'Montserrat' },
  Playfair_Display: { heading: 'Playfair Display', body: 'Source Sans Pro' },
  Merriweather: { heading: 'Merriweather', body: 'Merriweather' },
  Poppins: { heading: 'Poppins', body: 'Poppins' },
  Raleway: { heading: 'Raleway', body: 'Raleway' },
  Oswald: { heading: 'Oswald', body: 'Roboto' },
};

// Default fallback fonts
const DEFAULT_FONTS = { heading: 'Roboto', body: 'Roboto' };

// Font size mappings based on font family (some fonts need size adjustments)
const FONT_SIZE_ADJUSTMENTS: Record<string, Partial<Record<'heading' | 'body', number>>> = {
  Playfair_Display: { heading: -1 },
  Merriweather: { heading: -1 },
};

/**
 * Parses a hex color and returns RGB components
 */
function parseHexColor(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

/**
 * Lightens a color by a given percentage
 */
function lightenColor(hex: string, percent: number): string {
  const rgb = parseHexColor(hex);
  if (!rgb) return hex;

  const lighten = (c: number) => Math.min(255, Math.round(c + (255 - c) * (percent / 100)));
  return `#${lighten(rgb.r).toString(16).padStart(2, '0')}${lighten(rgb.g).toString(16).padStart(2, '0')}${lighten(rgb.b).toString(16).padStart(2, '0')}`;
}

/**
 * Determines if a color is light or dark
 */
function isLightColor(hex: string): boolean {
  const rgb = parseHexColor(hex);
  if (!rgb) return true;

  // Using relative luminance formula
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance > 0.5;
}

/**
 * Creates normalized styling tokens from raw theme color and font family inputs.
 *
 * @param themeColor - The primary theme color (hex string, e.g., "#2563eb")
 * @param fontFamily - The font family name (e.g., "Inter", "Roboto")
 * @returns Normalized StylingTokens object for consistent rendering
 */
export function createStylingTokens(themeColor?: string, fontFamily?: string): StylingTokens {
  const normalizedColor = themeColor && /^#[0-9A-Fa-f]{6}$/.test(themeColor) ? themeColor : '#333333';
  const normalizedFont = fontFamily || 'Roboto';

  // Get font mappings
  const fontKey = normalizedFont.replace(/\s+/g, '_');
  const fonts = FONT_MAPPINGS[fontKey] || DEFAULT_FONTS;

  // Get size adjustments if any
  const adjustments = FONT_SIZE_ADJUSTMENTS[fontKey] || {};

  // Determine text color based on theme color
  const textOnPrimary = isLightColor(normalizedColor) ? '#1a1a1a' : '#ffffff';
  const backgroundColor = isLightColor(normalizedColor) ? '#ffffff' : '#1a1a1a';

  const baseFontSize = 14;
  const headingAdjustment = adjustments.heading || 0;
  const bodyAdjustment = adjustments.body || 0;

  return {
    // Color tokens
    primaryColor: normalizedColor,
    primaryColorHex: normalizedColor,
    textColor: textOnPrimary,
    textColorHex: textOnPrimary,
    backgroundColor,
    accentColor: lightenColor(normalizedColor, 20),

    // Typography tokens
    fontFamily: normalizedFont,
    headingFont: fonts.heading,
    bodyFont: fonts.body,
    fontSizeXs: `${baseFontSize + bodyAdjustment - 4}px`,
    fontSizeSm: `${baseFontSize + bodyAdjustment - 2}px`,
    fontSizeBase: `${baseFontSize + bodyAdjustment}px`,
    fontSizeLg: `${baseFontSize + bodyAdjustment + 2}px`,
    fontSizeXl: `${baseFontSize + bodyAdjustment + 4 + headingAdjustment}px`,
    fontSize2xl: `${baseFontSize + bodyAdjustment + 8 + headingAdjustment}px`,
    fontSize3xl: `${baseFontSize + bodyAdjustment + 12 + headingAdjustment}px`,
    fontSize4xl: `${baseFontSize + bodyAdjustment + 16 + headingAdjustment}px`,

    // Spacing tokens
    spacingXs: '4px',
    spacingSm: '8px',
    spacingMd: '16px',
    spacingLg: '24px',
    spacingXl: '32px',
    spacing2xl: '48px',

    // Line height
    lineHeightTight: 1.25,
    lineHeightNormal: 1.5,
    lineHeightRelaxed: 1.75,
  };
}

/**
 * Default styling tokens for fallback
 */
export const defaultStylingTokens: StylingTokens = createStylingTokens('#333333', 'Roboto');
