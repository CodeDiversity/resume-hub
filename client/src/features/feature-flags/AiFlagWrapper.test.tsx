import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AiFlagWrapper } from '@/features/feature-flags/AiFlagWrapper';
import * as useFeatureFlagModule from '@/features/feature-flags/useFeatureFlag';

vi.mock('@/features/feature-flags/useFeatureFlag', () => ({
  useAiEnabled: vi.fn(),
}));

describe('AiFlagWrapper', () => {
  const mockUseAiEnabled = vi.mocked(useFeatureFlagModule.useAiEnabled);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('when AI is enabled', () => {
    it('renders children', () => {
      mockUseAiEnabled.mockReturnValue(true);

      render(
        <AiFlagWrapper>
          <div data-testid="ai-content">AI Content</div>
        </AiFlagWrapper>
      );

      expect(screen.getByTestId('ai-content')).toBeInTheDocument();
    });
  });

  describe('when AI is disabled', () => {
    it('renders null by default (default fallback)', () => {
      mockUseAiEnabled.mockReturnValue(false);

      const { container } = render(
        <AiFlagWrapper>
          <div data-testid="ai-content">AI Content</div>
        </AiFlagWrapper>
      );

      expect(container.firstChild).toBeNull();
    });

    it('renders custom fallback when provided', () => {
      mockUseAiEnabled.mockReturnValue(false);

      render(
        <AiFlagWrapper fallback={<div data-testid="fallback">Fallback Content</div>}>
          <div data-testid="ai-content">AI Content</div>
        </AiFlagWrapper>
      );

      expect(screen.getByTestId('fallback')).toBeInTheDocument();
      expect(screen.queryByTestId('ai-content')).not.toBeInTheDocument();
    });
  });
});
