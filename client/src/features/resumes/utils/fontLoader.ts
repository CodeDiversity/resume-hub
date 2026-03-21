import { Font } from '@react-pdf/renderer';

type PdfFontStyle = 'normal' | 'italic';
type PdfFontWeight = 'normal' | 'bold';
type PdfFontSource = {
  src: string;
  fontWeight?: PdfFontWeight;
  fontStyle?: PdfFontStyle;
};

/**
 * Font family definitions for the application.
 * These fonts are used for both web rendering and PDF generation.
 */
export const FONT_FAMILIES = {
  // Sans-serif fonts
  inter: 'Inter',
  roboto: 'Roboto',
  openSans: 'Open Sans',
  lato: 'Lato',
  sourceSans3: 'Source Sans 3',
  montserrat: 'Montserrat',
  // Serif fonts
  lora: 'Lora',
} as const;

export type FontFamily = typeof FONT_FAMILIES[keyof typeof FONT_FAMILIES];

/**
 * Google Fonts URL for web fonts.
 * Includes all supported font families for web rendering.
 */
const GOOGLE_FONTS_URL = [
  'family=Inter:wght@400;600;700',
  'family=Lora:wght@400;600;700',
  'family=Roboto:wght@400;500;700',
  'family=Open+Sans:wght@400;600;700',
  'family=Lato:wght@400;700',
  'family=Source+Sans+3:wght@400;600;700',
  'family=Montserrat:wght@400;600;700',
].join('&');

/**
 * Load Google Fonts for web rendering.
 * This creates @font-face rules for all supported font families.
 */
function loadWebFonts(): void {
  // Check if fonts are already loaded
  if (document.getElementById('app-google-fonts')) {
    return;
  }

  const link = document.createElement('link');
  link.id = 'app-google-fonts';
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?${GOOGLE_FONTS_URL}&display=swap`;
  document.head.appendChild(link);
}

/**
 * Register all allowed ATS-safe fonts for react-pdf.
 * All google/fonts-hosted fonts now use variable font format ([wght].ttf).
 * Variable fonts contain all weights in one file; react-pdf uses font-variation-settings
 * internally to select the correct weight when fontWeight is specified.
 */
function registerPdfFonts(): void {
  // Roboto - Variable font (Roboto[wdth,wght].ttf contains all weights)
  // Note: wdth axis controls width, wght axis controls weight
  Font.register({
    family: 'Roboto',
    fonts: [
      { src: 'https://raw.githubusercontent.com/google/fonts/main/ofl/roboto/Roboto[wdth,wght].ttf' },
      { src: 'https://raw.githubusercontent.com/google/fonts/main/ofl/roboto/Roboto-Italic[wdth,wght].ttf', fontStyle: 'italic' },
    ] satisfies PdfFontSource[],
  });

  // Inter - Variable font (Inter[opsz,wght].ttf contains all weights)
  Font.register({
    family: 'Inter',
    fonts: [
      { src: 'https://raw.githubusercontent.com/google/fonts/main/ofl/inter/Inter[opsz,wght].ttf' },
      { src: 'https://raw.githubusercontent.com/google/fonts/main/ofl/inter/Inter-Italic[opsz,wght].ttf', fontStyle: 'italic' },
    ] satisfies PdfFontSource[],
  });

  // Open Sans - Variable font
  Font.register({
    family: 'Open Sans',
    fonts: [
      { src: 'https://raw.githubusercontent.com/google/fonts/main/ofl/opensans/OpenSans[wdth,wght].ttf' },
      { src: 'https://raw.githubusercontent.com/google/fonts/main/ofl/opensans/OpenSans-Italic[wdth,wght].ttf', fontStyle: 'italic' },
    ] satisfies PdfFontSource[],
  });
  Font.register({
    family: 'Open_Sans',
    fonts: [
      { src: 'https://raw.githubusercontent.com/google/fonts/main/ofl/opensans/OpenSans[wdth,wght].ttf' },
      { src: 'https://raw.githubusercontent.com/google/fonts/main/ofl/opensans/OpenSans-Italic[wdth,wght].ttf', fontStyle: 'italic' },
    ] satisfies PdfFontSource[],
  });

  // Lato - Static fonts (still available in google/fonts)
  const latoBase = 'https://raw.githubusercontent.com/google/fonts/main/ofl/lato';
  Font.register({
    family: 'Lato',
    fonts: [
      { src: `${latoBase}/Lato-Regular.ttf`, fontWeight: 'normal' },
      { src: `${latoBase}/Lato-Bold.ttf`, fontWeight: 'bold' },
      { src: `${latoBase}/Lato-Italic.ttf`, fontWeight: 'normal', fontStyle: 'italic' },
      { src: `${latoBase}/Lato-BoldItalic.ttf`, fontWeight: 'bold', fontStyle: 'italic' },
    ] satisfies PdfFontSource[],
  });

  // Source Sans 3 - Variable font (from adobe-fonts repository)
  Font.register({
    family: 'Source Sans 3',
    fonts: [
      { src: 'https://raw.githubusercontent.com/adobe-fonts/source-sans/release/OTF/SourceSans3[wght].ttf' },
      { src: 'https://raw.githubusercontent.com/adobe-fonts/source-sans/release/OTF/SourceSans3-Italic[wght].ttf', fontStyle: 'italic' },
    ] satisfies PdfFontSource[],
  });
  Font.register({
    family: 'Source_Sans_3',
    fonts: [
      { src: 'https://raw.githubusercontent.com/adobe-fonts/source-sans/release/OTF/SourceSans3[wght].ttf' },
      { src: 'https://raw.githubusercontent.com/adobe-fonts/source-sans/release/OTF/SourceSans3-Italic[wght].ttf', fontStyle: 'italic' },
    ] satisfies PdfFontSource[],
  });

  // Lora - Variable font
  Font.register({
    family: 'Lora',
    fonts: [
      { src: 'https://raw.githubusercontent.com/google/fonts/main/ofl/lora/Lora[wght].ttf' },
      { src: 'https://raw.githubusercontent.com/google/fonts/main/ofl/lora/Lora-Italic[wght].ttf', fontStyle: 'italic' },
    ] satisfies PdfFontSource[],
  });

  // Montserrat - Static TTF files from Google Fonts (fonts.gstatic.com)
  // These are properly weighted static fonts that work correctly with react-pdf
  Font.register({
    family: 'Montserrat',
    fonts: [
      { src: 'https://fonts.gstatic.com/s/montserrat/v31/JTUHjIg1_i6t8kCHKm4532VJOt5-QNFgpCtr6Ew-.ttf', fontWeight: 'normal' },
      { src: 'https://fonts.gstatic.com/s/montserrat/v31/JTUHjIg1_i6t8kCHKm4532VJOt5-QNFgpCuM70w-.ttf', fontWeight: 'bold' },
      { src: 'https://fonts.gstatic.com/s/montserrat/v31/JTUFjIg1_i6t8kCHKm459Wx7xQYXK0vOoz6jq6R9aX8.ttf', fontStyle: 'italic' },
    ] satisfies PdfFontSource[],
  });
}

/**
 * Unified font loading helper.
 * Loads fonts for both web (@font-face via Google Fonts) and PDF (react-pdf Font.register).
 * Call this once at application startup to ensure fonts are available for all rendering.
 */
export function loadFonts(): void {
  loadWebFonts();
  registerPdfFonts();
}

/**
 * Legacy export for backwards compatibility.
 * @deprecated Use loadFonts() instead.
 */
export function registerFonts(): void {
  registerPdfFonts();
}