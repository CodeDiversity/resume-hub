/**
 * AiFlagWrapper component for conditional rendering based on AI feature flag.
 *
 * Renders children when AI features are enabled, or a fallback when disabled.
 * Provides a declarative way to conditionally show AI-specific UI.
 */

import type { ReactNode } from 'react';
import { useAiEnabled } from '@/features/feature-flags/useFeatureFlag';

export interface AiFlagWrapperProps {
  /** Content to render when AI is enabled */
  children: ReactNode;
  /** Content to render when AI is disabled (defaults to null) */
  fallback?: ReactNode;
}

/**
 * Wrapper component that conditionally renders children based on AI feature flag.
 *
 * @param props - Component props
 * @param props.children - Content to render when AI is enabled
 * @param props.fallback - Content to render when AI is disabled (defaults to null)
 * @returns Children if AI enabled, fallback otherwise
 *
 * @example
 * ```tsx
 * // Basic usage - renders null when disabled
 * <AiFlagWrapper>
 *   <AiRewriteButton />
 * </AiFlagWrapper>
 *
 * @example
 * ```tsx
 * // With custom fallback
 * <AiFlagWrapper fallback={<ManualEditButton />}>
 *   <AiRewriteButton />
 * </AiFlagWrapper>
 * ```
 */
export function AiFlagWrapper({ children, fallback = null }: AiFlagWrapperProps): ReactNode {
  const aiEnabled = useAiEnabled();

  if (!aiEnabled) {
    return fallback;
  }

  return children;
}
