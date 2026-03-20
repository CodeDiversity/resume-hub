import { describe, it, expect } from 'vitest';
import { buildResumeRenderModel } from '@/features/resumes/utils/resumeRenderModel';
import type { Bullet } from '@/services/bullets';
import type { WorkHistory } from '@/services/workHistory';
import type { BulletOverrideMap } from '@/features/resumes/components/build-resume/types';

describe('resumeRenderModel AI overrides', () => {
  const mockBullet1: Bullet = {
    id: 'bullet-1',
    text: 'Original bullet text',
    strength: 3,
    userId: 'user-1',
    tags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const mockBullet2: Bullet = {
    id: 'bullet-2',
    text: 'Another bullet',
    strength: 2,
    userId: 'user-1',
    tags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const mockWorkHistory: WorkHistory[] = [
    {
      id: 'job-1',
      userId: 'user-1',
      company: 'Test Company',
      title: 'Software Engineer',
      startDate: '2020-01',
      endDate: '2021-01',
      bullets: [mockBullet1, mockBullet2],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  const sections = [
    { title: 'Work History', bulletIds: ['bullet-1', 'bullet-2'], visible: true, type: 'work-history', order: 0 },
  ];

  describe('override precedence', () => {
    it('should use override text when an accepted rewrite exists', () => {
      const overrides: BulletOverrideMap = {
        'bullet-1': {
          bulletId: 'bullet-1',
          originalText: 'Original bullet text',
          rewrittenText: 'Rewritten bullet text',
          rationale: 'Improved clarity',
          source: 'ai-rewrite',
          timestamp: Date.now(),
        },
      };

      const result = buildResumeRenderModel({
        sections,
        bullets: [mockBullet1, mockBullet2],
        workHistory: mockWorkHistory,
        bulletOverrides: overrides,
      });

      const workHistoryBullet = result.workHistory[0].bullets.find(b => b.id === 'bullet-1');
      expect(workHistoryBullet?.text).toBe('Rewritten bullet text');
    });

    it('should preserve original text for bullets without overrides', () => {
      const overrides: BulletOverrideMap = {
        'bullet-1': {
          bulletId: 'bullet-1',
          originalText: 'Original bullet text',
          rewrittenText: 'Rewritten bullet text',
          rationale: 'Improved clarity',
          source: 'ai-rewrite',
          timestamp: Date.now(),
        },
      };

      const result = buildResumeRenderModel({
        sections,
        bullets: [mockBullet1, mockBullet2],
        workHistory: mockWorkHistory,
        bulletOverrides: overrides,
      });

      const workHistoryBullet = result.workHistory[0].bullets.find(b => b.id === 'bullet-2');
      expect(workHistoryBullet?.text).toBe('Another bullet');
    });

    it('should apply overrides to sectionBullets as well', () => {
      const overrides: BulletOverrideMap = {
        'bullet-1': {
          bulletId: 'bullet-1',
          originalText: 'Original bullet text',
          rewrittenText: 'Rewritten bullet text',
          rationale: 'Improved clarity',
          source: 'ai-rewrite',
          timestamp: Date.now(),
        },
      };

      const result = buildResumeRenderModel({
        sections,
        bullets: [mockBullet1, mockBullet2],
        bulletOverrides: overrides,
      });

      const sectionBullets = result.sectionBullets.get('Work History') || [];
      const bullet1 = sectionBullets.find(b => b.id === 'bullet-1');
      const bullet2 = sectionBullets.find(b => b.id === 'bullet-2');

      expect(bullet1?.text).toBe('Rewritten bullet text');
      expect(bullet2?.text).toBe('Another bullet');
    });
  });

  describe('unaffected behavior for untouched bullets', () => {
    it('should work correctly with empty overrides', () => {
      const result = buildResumeRenderModel({
        sections,
        bullets: [mockBullet1, mockBullet2],
        workHistory: mockWorkHistory,
        bulletOverrides: {},
      });

      const workHistoryBullet = result.workHistory[0].bullets.find(b => b.id === 'bullet-1');
      expect(workHistoryBullet?.text).toBe('Original bullet text');
    });

    it('should work correctly with undefined overrides', () => {
      const result = buildResumeRenderModel({
        sections,
        bullets: [mockBullet1, mockBullet2],
        workHistory: mockWorkHistory,
      });

      const workHistoryBullet = result.workHistory[0].bullets.find(b => b.id === 'bullet-1');
      expect(workHistoryBullet?.text).toBe('Original bullet text');
    });
  });

  describe('correct revert fallback', () => {
    it('should restore original text when override is removed', () => {
      // Simulate having no override (reverted state)
      const result = buildResumeRenderModel({
        sections,
        bullets: [mockBullet1, mockBullet2],
        workHistory: mockWorkHistory,
        bulletOverrides: {},
      });

      const workHistoryBullet = result.workHistory[0].bullets.find(b => b.id === 'bullet-1');
      expect(workHistoryBullet?.text).toBe('Original bullet text');
    });

    it('should handle mixed override states correctly', () => {
      const overrides: BulletOverrideMap = {
        'bullet-1': {
          bulletId: 'bullet-1',
          originalText: 'Original bullet text',
          rewrittenText: 'Rewritten bullet 1',
          rationale: 'Improved',
          source: 'ai-rewrite',
          timestamp: Date.now(),
        },
        // bullet-2 has no override
      };

      const result = buildResumeRenderModel({
        sections,
        bullets: [mockBullet1, mockBullet2],
        workHistory: mockWorkHistory,
        bulletOverrides: overrides,
      });

      const bullet1 = result.workHistory[0].bullets.find(b => b.id === 'bullet-1');
      const bullet2 = result.workHistory[0].bullets.find(b => b.id === 'bullet-2');

      expect(bullet1?.text).toBe('Rewritten bullet 1');
      expect(bullet2?.text).toBe('Another bullet');
    });
  });

  describe('bullet ID preservation', () => {
    it('should preserve bullet IDs for selection semantics', () => {
      const overrides: BulletOverrideMap = {
        'bullet-1': {
          bulletId: 'bullet-1',
          originalText: 'Original bullet text',
          rewrittenText: 'Rewritten bullet text',
          rationale: 'Improved clarity',
          source: 'ai-rewrite',
          timestamp: Date.now(),
        },
      };

      const result = buildResumeRenderModel({
        sections,
        bullets: [mockBullet1, mockBullet2],
        workHistory: mockWorkHistory,
        bulletOverrides: overrides,
      });

      const workHistoryBullet = result.workHistory[0].bullets.find(b => b.id === 'bullet-1');
      expect(workHistoryBullet?.id).toBe('bullet-1');
    });
  });
});
