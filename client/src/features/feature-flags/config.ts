/**
 * Feature flag configuration module for client-side AI feature management.
 *
 * Provides strict parsing of VITE_AI_ENABLED environment variable with
 * fail-closed semantics (only "true" enables, all else disables).
 */

/**
 * Type representing valid feature flag names.
 */
export type FlagName = 'ai';

/**
 * Parse AI flag value from environment with strict semantics.
 * Only case-insensitive "true" enables AI; all other values (including
 * undefined, "false", "1", "yes") disable AI for safety.
 *
 * @param value - The raw environment variable value
 * @returns true if value is exactly "true" (case-insensitive), false otherwise
 */
export function parseAiFlag(value: string | undefined): boolean {
  if (value === undefined) {
    return false;
  }
  return value.toLowerCase() === 'true';
}

/**
 * Check if we're running in development mode.
 */
const isDev = import.meta.env.DEV;

/**
 * Flag configuration for VITE_AI_ENABLED.
 * Parsed once at module load for consistent access across components.
 */
const aiEnabled = parseAiFlag(import.meta.env.VITE_AI_ENABLED);

// Development-only warnings for misconfiguration
if (isDev) {
  const envValue = import.meta.env.VITE_AI_ENABLED;

  if (envValue === undefined) {
    console.warn(
      '[Feature Flags] VITE_AI_ENABLED is not set. AI features will be disabled. ' +
        'Set VITE_AI_ENABLED=true to enable AI features in development.'
    );
  } else if (envValue.toLowerCase() !== 'true' && envValue.toLowerCase() !== 'false') {
    console.warn(
      `[Feature Flags] VITE_AI_ENABLED has invalid value "${envValue}". ` +
        'Only "true" enables AI features. Current behavior: AI is disabled.'
    );
  }
}

/**
 * Feature flags object with resolved boolean values.
 * Values are computed once at module load time.
 */
export const featureFlags: Record<FlagName, boolean> = {
  ai: aiEnabled,
};

/**
 * Metadata about each feature flag for documentation and debugging.
 */
export const flagMetadata: Record<FlagName, { description: string; envKey: string }> = {
  ai: {
    description: 'Enables AI-powered resume features (bullet rewrites, suggestions)',
    envKey: 'VITE_AI_ENABLED',
  },
};

