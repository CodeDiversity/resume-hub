import { describe, it, expect } from 'vitest';
import { mergeActivityItems } from '@/features/dashboard/hooks/useRecentActivity';
import type { Application as ApplicationFixture } from '@/services/applications';
import type { Interview as InterviewFixture } from '@/features/interviews/types';

describe('useRecentActivity', () => {
  // Test fixtures
  const baseApplications: ApplicationFixture[] = [
    {
      id: 'app-1',
      userId: 'user-1',
      jobId: 'j1',
      job: { id: 'j1', company: 'Google', title: 'Software Engineer' },
      stage: 'APPLIED',
      appliedDate: '2024-01-15T10:00:00Z',
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
    },
    {
      id: 'app-2',
      userId: 'user-1',
      jobId: 'j2',
      job: { id: 'j2', company: 'Meta', title: 'Frontend Dev' },
      stage: 'INTERVIEW',
      appliedDate: '2024-01-10T10:00:00Z',
      createdAt: '2024-01-10T10:00:00Z',
      updatedAt: '2024-01-20T14:30:00Z',
    },
  ];

  const baseInterviews: InterviewFixture[] = [
    {
      id: 'int-1',
      applicationId: 'app-2',
      roundNumber: 1,
      type: 'PHONE',
      interviewer: 'John Doe',
      scheduledDate: '2024-01-25T10:00:00Z',
      outcome: 'PENDING',
      createdAt: '2024-01-18T10:00:00Z',
      updatedAt: '2024-01-18T10:00:00Z',
    },
  ];

  describe('mergeActivityItems', () => {
    it('should return empty array for empty inputs', () => {
      const result = mergeActivityItems([], []);
      expect(result).toHaveLength(0);
    });

    it('should return only applications when no interviews', () => {
      const result = mergeActivityItems(baseApplications, []);
      expect(result).toHaveLength(2);
      expect(result.every((item) => item.type === 'application')).toBe(true);
    });

    it('should return only interviews when no applications', () => {
      const result = mergeActivityItems([], baseInterviews);
      expect(result).toHaveLength(1);
      expect(result[0].type).toBe('interview');
    });

    it('should merge and sort by timestamp descending (reverse-chronological)', () => {
      const apps: ApplicationFixture[] = [
        {
          id: 'app-1',
          userId: 'user-1',
          jobId: 'j1',
          job: { id: 'j1', company: 'Co1', title: 'Title1' },
          stage: 'APPLIED',
          appliedDate: '2024-01-01T10:00:00Z',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      ];
      const ints: InterviewFixture[] = [
        {
          id: 'int-1',
          applicationId: 'app-2',
          roundNumber: 1,
          type: 'PHONE',
          interviewer: 'John',
          scheduledDate: '2024-01-10T10:00:00Z',
          outcome: 'PENDING',
          createdAt: '2024-01-10T10:00:00Z',
          updatedAt: '2024-01-10T10:00:00Z',
        },
      ];

      const result = mergeActivityItems(apps, ints);
      expect(result).toHaveLength(2);
      // Should be sorted descending (most recent first)
      expect(new Date(result[0].timestamp).getTime()).toBeGreaterThanOrEqual(
        new Date(result[1].timestamp).getTime()
      );
    });

    it('should limit to 10 items', () => {
      const manyApps: ApplicationFixture[] = Array.from({ length: 15 }, (_, i) => ({
        id: `app-${i}`,
        userId: 'user-1',
        jobId: `j${i}`,
        job: { id: `j${i}`, company: `Company ${i}`, title: `Title ${i}` },
        stage: 'APPLIED' as const,
        appliedDate: `2024-01-${String(i + 1).padStart(2, '0')}T10:00:00Z`,
        createdAt: `2024-01-${String(i + 1).padStart(2, '0')}T10:00:00Z`,
        updatedAt: `2024-01-${String(i + 1).padStart(2, '0')}T10:00:00Z`,
      }));

      const result = mergeActivityItems(manyApps, []);
      expect(result).toHaveLength(10);
    });

    it('should include correct metadata for application items', () => {
      const result = mergeActivityItems(baseApplications, []);
      const appItems = result.filter((item) => item.type === 'application');
      expect(appItems.length).toBe(2);
      // Check that app-1 exists with correct metadata (sorted by timestamp desc)
      const app1Item = appItems.find((item) => item.applicationId === 'app-1');
      expect(app1Item).toBeDefined();
      expect(app1Item?.title).toContain('Google');
      expect(app1Item?.subtitle).toBeDefined();
    });

    it('should include correct metadata for interview items', () => {
      const result = mergeActivityItems(baseApplications, baseInterviews);
      const intItem = result.find((item) => item.type === 'interview');
      expect(intItem).toBeDefined();
      expect(intItem?.applicationId).toBe('app-2');
      expect(intItem?.title).toContain('Meta');
    });
  });

  describe('useRecentActivity (pure function)', () => {
    it('should return formatted activity items', () => {
      const activityItems = mergeActivityItems(baseApplications, baseInterviews);
      expect(activityItems).toBeDefined();
      expect(Array.isArray(activityItems)).toBe(true);
    });

    it('should handle empty inputs gracefully', () => {
      const activityItems = mergeActivityItems([], []);
      expect(activityItems).toHaveLength(0);
    });
  });
});
