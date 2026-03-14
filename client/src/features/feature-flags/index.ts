/**
 * Feature flags module barrel exports.
 *
 * Provides centralized access to feature flag configuration, hooks,
 * and wrapper components.
 */

// Config exports
export { featureFlags, flagMetadata, parseAiFlag } from '@/features/feature-flags/config';
export type { FlagName } from '@/features/feature-flags/config';

// Hook exports
export { useAiEnabled, useFeatureFlag } from '@/features/feature-flags/useFeatureFlag';

// Component exports
export { AiFlagWrapper } from '@/features/feature-flags/AiFlagWrapper';
export type { AiFlagWrapperProps } from '@/features/feature-flags/AiFlagWrapper';
export { AiRouteGuard } from '@/features/feature-flags/AiRouteGuard';
export type { AiRouteGuardProps } from '@/features/feature-flags/AiRouteGuard';
