/**
 * Centralized confidence tokens for cover letter AI features.
 * Used by BlockHighlightWrapper and CoverLetterReviewBanner.
 * Note: Per-block review controls are handled within BlockHighlightWrapper itself,
 * not as a separate PerBlockReviewItem component.
 */

export const CONFIDENCE_COLORS = {
  high: '#2e7d32',    // green-800
  medium: '#ed6c02',  // warning orange
  low: '#d32f2f',     // error red
} as const;

export const CONFIDENCE_LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
} as const;

export type ConfidenceLevel = keyof typeof CONFIDENCE_COLORS;

/**
 * MUI Chip color mapping for confidence levels.
 * Used for per-block review confidence chips.
 */
export const CONFIDENCE_CHIP_COLORS: Record<ConfidenceLevel, 'success' | 'warning' | 'error'> = {
  high: 'success',
  medium: 'warning',
  low: 'error',
} as const;
