import { describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useFeatureFlag, useAiEnabled } from '@/features/feature-flags/useFeatureFlag';
import * as config from '@/features/feature-flags/config';

vi.mock('@/features/feature-flags/config', () => ({
  featureFlags: {
    ai: false,
  },
}));

describe('useFeatureFlag', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns false when AI flag is disabled', () => {
    vi.mocked(config.featureFlags).ai = false;
    const { result } = renderHook(() => useFeatureFlag('ai'));
    expect(result.current).toBe(false);
  });

  it('returns true when AI flag is enabled', () => {
    vi.mocked(config.featureFlags).ai = true;
    const { result } = renderHook(() => useFeatureFlag('ai'));
    expect(result.current).toBe(true);
  });
});

describe('useAiEnabled', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns false when AI flag is disabled', () => {
    vi.mocked(config.featureFlags).ai = false;
    const { result } = renderHook(() => useAiEnabled());
    expect(result.current).toBe(false);
  });

  it('returns true when AI flag is enabled', () => {
    vi.mocked(config.featureFlags).ai = true;
    const { result } = renderHook(() => useAiEnabled());
    expect(result.current).toBe(true);
  });
});
