import { describe, expect, it, vi } from 'vitest';

import { detectAndClearStaleOverrides } from '@/features/resumes/components/build-resume/types';
import type { Bullet } from '@/services/bullets';
import type { BulletOverride, BulletOverrideMap } from '@/features/resumes/components/build-resume/types';

describe('detectAndClearStaleOverrides', () => {
  // Helper to create a bullet with updatedAt timestamp
  const createBullet = (id: string, updatedAt: string): Bullet => ({
    id,
    text: 'Test bullet text',
    strength: 5,
    userId: 'u1',
    tags: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt,
  });

  // Helper to create an override with timestamp (Unix ms)
  const createOverride = (bulletId: string, timestamp: number): BulletOverride => ({
    bulletId,
    originalText: 'Original text',
    rewrittenText: 'Rewritten text',
    rationale: 'Improved wording',
    source: 'ai-rewrite',
    timestamp,
  });

  describe('stale override detection', () => {
    it('should NOT mark override as stale when override is newer than canonical', () => {
      // Override timestamp: 1 hour ago (newer)
      const overrideTimestamp = Date.now() - 3600000;
      // Canonical updatedAt: 2 hours ago (older)
      const canonicalUpdatedAt = new Date(Date.now() - 7200000).toISOString();

      const overrides: BulletOverrideMap = {
        'bullet-1': createOverride('bullet-1', overrideTimestamp),
      };
      const bullets: Bullet[] = [createBullet('bullet-1', canonicalUpdatedAt)];

      const staleIds = detectAndClearStaleOverrides(overrides, bullets);

      expect(staleIds).toHaveLength(0);
    });

    it('should mark override as stale when canonical is older than override', () => {
      // Override timestamp: 2 hours ago (older)
      const overrideTimestamp = Date.now() - 7200000;
      // Canonical updatedAt: 1 hour ago (newer)
      const canonicalUpdatedAt = new Date(Date.now() - 3600000).toISOString();

      const overrides: BulletOverrideMap = {
        'bullet-1': createOverride('bullet-1', overrideTimestamp),
      };
      const bullets: Bullet[] = [createBullet('bullet-1', canonicalUpdatedAt)];

      const staleIds = detectAndClearStaleOverrides(overrides, bullets);

      expect(staleIds).toContain('bullet-1');
      expect(staleIds).toHaveLength(1);
    });

    it('should NOT mark override as stale when override timestamp equals canonical', () => {
      // Same timestamp for both
      const timestamp = Date.now() - 3600000;
      const canonicalUpdatedAt = new Date(timestamp).toISOString();

      const overrides: BulletOverrideMap = {
        'bullet-1': createOverride('bullet-1', timestamp),
      };
      const bullets: Bullet[] = [createBullet('bullet-1', canonicalUpdatedAt)];

      const staleIds = detectAndClearStaleOverrides(overrides, bullets);

      expect(staleIds).toHaveLength(0);
    });

    it('should NOT mark override as stale when canonical bullet is not found', () => {
      // Override exists but bullet was deleted
      const overrides: BulletOverrideMap = {
        'deleted-bullet': createOverride('deleted-bullet', Date.now() - 3600000),
      };
      const bullets: Bullet[] = [];

      const staleIds = detectAndClearStaleOverrides(overrides, bullets);

      expect(staleIds).toHaveLength(0);
    });

    it('should return empty array when overrides map is empty', () => {
      const overrides: BulletOverrideMap = {};
      const bullets: Bullet[] = [createBullet('bullet-1', new Date().toISOString())];

      const staleIds = detectAndClearStaleOverrides(overrides, bullets);

      expect(staleIds).toHaveLength(0);
    });

    it('should handle multiple overrides with mixed staleness', () => {
      const staleTimestamp = Date.now() - 7200000; // 2 hours ago
      const freshTimestamp = Date.now() - 3600000; // 1 hour ago

      const overrides: BulletOverrideMap = {
        'stale-bullet': createOverride('stale-bullet', staleTimestamp),
        'fresh-bullet': createOverride('fresh-bullet', freshTimestamp),
        'deleted-bullet': createOverride('deleted-bullet', staleTimestamp),
      };

      const bullets: Bullet[] = [
        createBullet('stale-bullet', new Date().toISOString()), // newer than override
        createBullet('fresh-bullet', new Date(staleTimestamp).toISOString()), // older than override
        // deleted-bullet not present
      ];

      const staleIds = detectAndClearStaleOverrides(overrides, bullets);

      expect(staleIds).toContain('stale-bullet');
      expect(staleIds).not.toContain('fresh-bullet');
      expect(staleIds).not.toContain('deleted-bullet');
      expect(staleIds).toHaveLength(1);
    });

    it('should correctly parse ISO string timestamps from canonical bullets', () => {
      // Test with explicit ISO strings to ensure parsing works correctly
      const overrideTimestamp = new Date('2024-01-01T12:00:00Z').getTime();
      const canonicalUpdatedAt = '2024-01-01T14:00:00Z'; // 2 hours later

      const overrides: BulletOverrideMap = {
        'bullet-1': createOverride('bullet-1', overrideTimestamp),
      };
      const bullets: Bullet[] = [createBullet('bullet-1', canonicalUpdatedAt)];

      const staleIds = detectAndClearStaleOverrides(overrides, bullets);

      expect(staleIds).toContain('bullet-1');
    });
  });
});
