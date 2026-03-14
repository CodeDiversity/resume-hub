/**
 * AiRouteGuard component for route-level protection of AI features.
 *
 * Provides route-level access control to AI-only routes. When AI features
 * are disabled via feature flag, users attempting to access protected routes
 * are silently redirected to a fallback path.
 */

import { Navigate, Outlet } from 'react-router-dom';
import { useAiEnabled } from '@/features/feature-flags/useFeatureFlag';

export interface AiRouteGuardProps {
  /** Child elements to render when AI is enabled */
  children?: React.ReactNode;
  /** Path to redirect to when AI is disabled */
  fallbackPath?: string;
}

/**
 * Route guard component that protects AI-only routes.
 *
 * @param children - Child elements to render when AI is enabled
 * @param fallbackPath - Path to redirect to when AI is disabled (defaults to '/dashboard')
 *
 * @example
 * ```tsx
 * // As a wrapper for a route element
 * <Route path="/jobs/:id/analysis" element={
 *   <AiRouteGuard fallbackPath="/jobs">
 *     <JobAnalysisPage />
 *   </AiRouteGuard>
 * } />
 *
 * // With Outlet for nested routes
 * <Route element={<AiRouteGuard fallbackPath="/dashboard" />}>
 *   <Route path="/ai-feature" element={<AiFeaturePage />} />
 * </Route>
 * ```
 */
export const AiRouteGuard = ({
  children,
  fallbackPath = '/dashboard',
}: AiRouteGuardProps): React.ReactElement => {
  const aiEnabled = useAiEnabled();

  if (!aiEnabled) {
    return <Navigate to={fallbackPath} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};
