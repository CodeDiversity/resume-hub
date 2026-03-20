/**
 * useFeatureFlag hook for accessing feature flag state.
 *
 * Provides consistent boolean access to feature flag state across components.
 * Currently supports 'ai' flag with potential for future flags.
 */

import { useSyncExternalStore } from 'react';
import { featureFlags, type FlagName } from '@/features/feature-flags/config';

/**
 * Snapshot function for useSyncExternalStore.
 * Returns the current feature flag value.
 */
function getSnapshot(flag: FlagName): boolean {
  return featureFlags[flag];
}

/**
 * Subscribe function for useSyncExternalStore (not used as flags are static).
 * Returns no-op unsubscribe function.
 */
function subscribe(): () => void {
  return () => {};
}

/**
 * GetServerSnapshot function for useSyncExternalStore.
 * Returns the current feature flag value (same as getSnapshot for client-side).
 */
function getServerSnapshot(flag: FlagName): boolean {
  return featureFlags[flag];
}

/**
 * Hook to access feature flag state.
 *
 * @param flag - The name of the flag to check (e.g., 'ai')
 * @returns boolean indicating whether the feature is enabled
 *
 * @example
 * ```tsx
 * const aiEnabled = useFeatureFlag('ai');
 *
 * if (aiEnabled) {
 *   return <AiButton />;
 * }
 * return <RegularButton />;
 * ```
 */
export function useFeatureFlag(flag: FlagName): boolean {
  return useSyncExternalStore(subscribe, () => getSnapshot(flag), () => getServerSnapshot(flag));
}

/**
 * Convenience hook specifically for checking if AI features are enabled.
 *
 * @returns boolean indicating whether AI features are enabled
 *
 * @example
 * ```tsx
 * const aiEnabled = useAiEnabled();
 *
 * return aiEnabled ? <AiRewriteButton /> : <ManualEditButton />;
 * ```
 */
export function useAiEnabled(): boolean {
  return useFeatureFlag('ai');
}
