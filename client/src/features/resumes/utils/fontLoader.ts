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
 * Using direct, verified TTF/OTF links from official GitHub repositories
 * to ensure stable access and correct font formats.
 */
function registerPdfFonts(): void {
  // Roboto - Official googlefonts repository
  const robotoBase = 'https://raw.githubusercontent.com/googlefonts/roboto/main/src/hinted';
  Font.register({
    family: 'Roboto',
    fonts: [
      { src: `${robotoBase}/Roboto-Regular.ttf`, fontWeight: 'normal' },
      { src: `${robotoBase}/Roboto-Bold.ttf`, fontWeight: 'bold' },
      { src: `${robotoBase}/Roboto-Italic.ttf`, fontWeight: 'normal', fontStyle: 'italic' },
      { src: `${robotoBase}/Roboto-BoldItalic.ttf`, fontWeight: 'bold', fontStyle: 'italic' },
    ] satisfies PdfFontSource[],
  });

  // Inter - Official rsms repository (v3.19)
  const interBase = 'https://raw.githubusercontent.com/rsms/inter/v3.19/docs/font-files';
  const interFonts = [
    { src: `${interBase}/Inter-Regular.otf`, fontWeight: 'normal' },
    { src: `${interBase}/Inter-Bold.otf`, fontWeight: 'bold' },
  ] satisfies PdfFontSource[];
  Font.register({ family: 'Inter', fonts: interFonts });

  // Open Sans - Official googlefonts repository
  const openSansBase = 'https://raw.githubusercontent.com/googlefonts/opensans/main/fonts/ttf';
  const openSansFonts = [
    { src: `${openSansBase}/OpenSans-Regular.ttf`, fontWeight: 'normal' },
    { src: `${openSansBase}/OpenSans-Bold.ttf`, fontWeight: 'bold' },
    { src: `${openSansBase}/OpenSans-Italic.ttf`, fontWeight: 'normal', fontStyle: 'italic' },
    { src: `${openSansBase}/OpenSans-BoldItalic.ttf`, fontWeight: 'bold', fontStyle: 'italic' },
  ] satisfies PdfFontSource[];
  Font.register({ family: 'Open Sans', fonts: openSansFonts });
  Font.register({ family: 'Open_Sans', fonts: openSansFonts }); // Compatibility with underscores

  // Lato - Official google/fonts repository
  const latoBase = 'https://raw.githubusercontent.com/google/fonts/main/ofl/lato';
  const latoFonts = [
    { src: `${latoBase}/Lato-Regular.ttf`, fontWeight: 'normal' },
    { src: `${latoBase}/Lato-Bold.ttf`, fontWeight: 'bold' },
    { src: `${latoBase}/Lato-Italic.ttf`, fontWeight: 'normal', fontStyle: 'italic' },
    { src: `${latoBase}/Lato-BoldItalic.ttf`, fontWeight: 'bold', fontStyle: 'italic' },
  ] satisfies PdfFontSource[];
  Font.register({ family: 'Lato', fonts: latoFonts });

  // Source Sans 3 - Official adobe-fonts repository
  const sourceSansBase = 'https://raw.githubusercontent.com/adobe-fonts/source-sans/release/OTF';
  const sourceSansFonts = [
    { src: `${sourceSansBase}/SourceSans3-Regular.otf`, fontWeight: 'normal' },
    { src: `${sourceSansBase}/SourceSans3-Bold.otf`, fontWeight: 'bold' },
  ] satisfies PdfFontSource[];
  Font.register({ family: 'Source Sans 3', fonts: sourceSansFonts });
  Font.register({ family: 'Source_Sans_3', fonts: sourceSansFonts }); // Compatibility with underscores

  // Lora - Official google/fonts repository
  const loraBase = 'https://raw.githubusercontent.com/google/fonts/main/ofl/lora';
  const loraFonts = [
    { src: `${loraBase}/Lora-Regular.ttf`, fontWeight: 'normal' },
    { src: `${loraBase}/Lora-Bold.ttf`, fontWeight: 'bold' },
    { src: `${loraBase}/Lora-Italic.ttf`, fontWeight: 'normal', fontStyle: 'italic' },
    { src: `${loraBase}/Lora-BoldItalic.ttf`, fontWeight: 'bold', fontStyle: 'italic' },
  ] satisfies PdfFontSource[];
  Font.register({ family: 'Lora', fonts: loraFonts });

  // Montserrat - Official google/fonts repository
  const montserratBase = 'https://raw.githubusercontent.com/google/fonts/main/ofl/montserrat';
  const montserratFonts = [
    { src: `${montserratBase}/Montserrat-Regular.ttf`, fontWeight: 'normal' },
    { src: `${montserratBase}/Montserrat-Bold.ttf`, fontWeight: 'bold' },
    { src: `${montserratBase}/Montserrat-Italic.ttf`, fontWeight: 'normal', fontStyle: 'italic' },
    { src: `${montserratBase}/Montserrat-BoldItalic.ttf`, fontWeight: 'bold', fontStyle: 'italic' },
  ] satisfies PdfFontSource[];
  Font.register({ family: 'Montserrat', fonts: montserratFonts });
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
