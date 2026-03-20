import { describe, expect, it, vi } from 'vitest';
import { parseAiFlag } from '@/features/feature-flags/config';

describe('parseAiFlag', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('when value is "true" (case-insensitive)', () => {
    it('returns true for "true"', () => {
      expect(parseAiFlag('true')).toBe(true);
    });

    it('returns true for "TRUE"', () => {
      expect(parseAiFlag('TRUE')).toBe(true);
    });

    it('returns true for "True"', () => {
      expect(parseAiFlag('True')).toBe(true);
    });

    it('returns true for "TrUe"', () => {
      expect(parseAiFlag('TrUe')).toBe(true);
    });
  });

  describe('when value is not "true"', () => {
    it('returns false for "false"', () => {
      expect(parseAiFlag('false')).toBe(false);
    });

    it('returns false for "FALSE"', () => {
      expect(parseAiFlag('FALSE')).toBe(false);
    });

    it('returns false for "1"', () => {
      expect(parseAiFlag('1')).toBe(false);
    });

    it('returns false for "0"', () => {
      expect(parseAiFlag('0')).toBe(false);
    });

    it('returns false for "yes"', () => {
      expect(parseAiFlag('yes')).toBe(false);
    });

    it('returns false for "no"', () => {
      expect(parseAiFlag('no')).toBe(false);
    });

    it('returns false for empty string', () => {
      expect(parseAiFlag('')).toBe(false);
    });

    it('returns false for " enabled"', () => {
      expect(parseAiFlag(' enabled')).toBe(false);
    });
  });

  describe('when value is undefined', () => {
    it('returns false for undefined', () => {
      expect(parseAiFlag(undefined)).toBe(false);
    });
  });
});

describe('featureFlags', () => {
  it('exports ai flag as boolean', async () => {
    const { featureFlags } = await import('@/features/feature-flags/config');
    expect(typeof featureFlags.ai).toBe('boolean');
  });
});

describe('flagMetadata', () => {
  it('exports metadata for ai flag', async () => {
    const { flagMetadata } = await import('@/features/feature-flags/config');
    expect(flagMetadata.ai).toBeDefined();
    expect(flagMetadata.ai.envKey).toBe('VITE_AI_ENABLED');
    expect(typeof flagMetadata.ai.description).toBe('string');
  });
});
