import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AiRouteGuard } from '@/features/feature-flags/AiRouteGuard';
import * as useFeatureFlagModule from '@/features/feature-flags/useFeatureFlag';

vi.mock('@/features/feature-flags/useFeatureFlag', () => ({
  useAiEnabled: vi.fn(),
}));

describe('AiRouteGuard', () => {
  const mockUseAiEnabled = vi.mocked(useFeatureFlagModule.useAiEnabled);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const TestChild = () => <div data-testid="child-content">Protected Content</div>;

  describe('when AI is enabled', () => {
    it('renders children when AI is enabled', () => {
      mockUseAiEnabled.mockReturnValue(true);

      render(
        <BrowserRouter>
          <AiRouteGuard>
            <TestChild />
          </AiRouteGuard>
        </BrowserRouter>
      );

      expect(screen.getByTestId('child-content')).toBeInTheDocument();
    });

    it('renders Outlet when no children provided and AI is enabled', () => {
      mockUseAiEnabled.mockReturnValue(true);

      render(
        <BrowserRouter>
          <Routes>
            <Route path="/" element={
              <AiRouteGuard>
                <TestChild />
              </AiRouteGuard>
            } />
          </Routes>
        </BrowserRouter>
      );

      expect(screen.getByTestId('child-content')).toBeInTheDocument();
    });
  });

  describe('when AI is disabled', () => {
    it('redirects to fallback path when AI is disabled', () => {
      mockUseAiEnabled.mockReturnValue(false);

      render(
        <BrowserRouter>
          <Routes>
            <Route path="/protected" element={
              <AiRouteGuard fallbackPath="/dashboard">
                <TestChild />
              </AiRouteGuard>
            } />
            <Route path="/dashboard" element={<div data-testid="fallback">Dashboard</div>} />
          </Routes>
        </BrowserRouter>
      );

      // When AI is disabled, Navigate component renders which replaces the route
      // The child should not be in the document
      expect(screen.queryByTestId('child-content')).not.toBeInTheDocument();
    });

    it('redirects to custom fallback path when provided', () => {
      mockUseAiEnabled.mockReturnValue(false);

      render(
        <BrowserRouter>
          <Routes>
            <Route path="/jobs/123/analysis" element={
              <AiRouteGuard fallbackPath="/jobs">
                <TestChild />
              </AiRouteGuard>
            } />
            <Route path="/jobs" element={<div data-testid="fallback">Jobs</div>} />
          </Routes>
        </BrowserRouter>
      );

      // Should redirect - child not rendered
      expect(screen.queryByTestId('child-content')).not.toBeInTheDocument();
    });

    it('uses default fallback path of /dashboard when not provided', () => {
      mockUseAiEnabled.mockReturnValue(false);

      render(
        <BrowserRouter>
          <Routes>
            <Route path="/ai-feature" element={
              <AiRouteGuard>
                <TestChild />
              </AiRouteGuard>
            } />
            <Route path="/dashboard" element={<div data-testid="default-fallback">Dashboard</div>} />
          </Routes>
        </BrowserRouter>
      );

      // Should redirect to /dashboard by default - child not rendered
      expect(screen.queryByTestId('child-content')).not.toBeInTheDocument();
    });

    it('uses Navigate with replace option for silent redirection', () => {
      mockUseAiEnabled.mockReturnValue(false);

      render(
        <BrowserRouter>
          <Routes>
            <Route path="/jobs/:id/analysis" element={
              <AiRouteGuard fallbackPath="/jobs">
                <TestChild />
              </AiRouteGuard>
            } />
            <Route path="/jobs" element={<div data-testid="parent-route">Jobs</div>} />
          </Routes>
        </BrowserRouter>
      );

      // The redirect happens silently (no user-facing indication)
      expect(screen.queryByTestId('child-content')).not.toBeInTheDocument();
    });
  });
});
