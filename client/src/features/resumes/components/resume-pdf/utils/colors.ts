import tinycolor from 'tinycolor2';

/**
 * Returns 'white' or 'black' based on the luminance of the provided hex color.
 * Used to ensure text remains readable on themed backgrounds.
 */
export const getContrastColor = (hexColor: string): string => {
  if (!hexColor) return '#000000';
  const color = tinycolor(hexColor);
  return color.isDark() ? '#FFFFFF' : '#000000';
};
