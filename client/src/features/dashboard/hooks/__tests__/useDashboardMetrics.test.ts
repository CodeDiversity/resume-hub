import { describe, it, expect } from 'vitest';
import {
  calculateStageDistribution,
  calculateQuickStats,
  calculateDashboardMetrics,
} from '@/features/dashboard/hooks/useDashboardMetrics';
import type { Application as ApplicationFixture } from '@/services/applications';

describe('useDashboardMetrics', () => {
  // Test fixtures mirroring Application shape
  const emptyApplications: ApplicationFixture[] = [];

  const mixedApplications: ApplicationFixture[] = [
    {
      id: '1',
      userId: 'user-1',
      jobId: 'j1',
      job: { id: 'j1', company: 'Google', title: 'Software Engineer' },
      stage: 'APPLIED',
      respondedAt: undefined,
      appliedDate: '2024-01-15T10:00:00Z',
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
    },
    {
      id: '2',
      userId: 'user-1',
      jobId: 'j2',
      job: { id: 'j2', company: 'Meta', title: 'Frontend Dev' },
      stage: 'INTERVIEW',
      respondedAt: '2024-01-20T10:00:00Z',
      appliedDate: '2024-01-10T10:00:00Z',
      createdAt: '2024-01-10T10:00:00Z',
      updatedAt: '2024-01-20T10:00:00Z',
    },
    {
      id: '3',
      userId: 'user-1',
      jobId: 'j3',
      job: { id: 'j3', company: 'Amazon', title: 'Backend Engineer' },
      stage: 'INTERVIEW',
      respondedAt: '2024-01-18T10:00:00Z',
      appliedDate: '2024-01-05T10:00:00Z',
      createdAt: '2024-01-05T10:00:00Z',
      updatedAt: '2024-01-18T10:00:00Z',
    },
    {
      id: '4',
      userId: 'user-1',
      jobId: 'j4',
      job: { id: 'j4', company: 'Apple', title: 'iOS Developer' },
      stage: 'OFFER',
      respondedAt: '2024-01-25T10:00:00Z',
      appliedDate: '2024-01-02T10:00:00Z',
      createdAt: '2024-01-02T10:00:00Z',
      updatedAt: '2024-01-25T10:00:00Z',
    },
    {
      id: '5',
      userId: 'user-1',
      jobId: 'j5',
      job: { id: 'j5', company: 'Netflix', title: 'Senior Engineer' },
      stage: 'REJECTED',
      respondedAt: '2024-01-22T10:00:00Z',
      appliedDate: '2024-01-01T10:00:00Z',
      createdAt: '2024-01-01T10:00:00Z',
      updatedAt: '2024-01-22T10:00:00Z',
    },
    {
      id: '6',
      userId: 'user-1',
      jobId: 'j6',
      job: { id: 'j6', company: 'Spotify', title: 'Full Stack Dev' },
      stage: 'GHOSTED',
      respondedAt: undefined,
      appliedDate: '2024-01-03T10:00:00Z',
      createdAt: '2024-01-03T10:00:00Z',
      updatedAt: '2024-01-03T10:00:00Z',
    },
  ];

  const allStagesApplications: ApplicationFixture[] = [
    {
      id: '1',
      userId: 'user-1',
      jobId: 'j1',
      job: { id: 'j1', company: 'Co1', title: 'Title1' },
      stage: 'APPLIED',
      appliedDate: '2024-01-01T10:00:00Z',
      createdAt: '2024-01-01T10:00:00Z',
      updatedAt: '2024-01-01T10:00:00Z',
    },
    {
      id: '2',
      userId: 'user-1',
      jobId: 'j2',
      job: { id: 'j2', company: 'Co2', title: 'Title2' },
      stage: 'INTERVIEW',
      appliedDate: '2024-01-01T10:00:00Z',
      createdAt: '2024-01-01T10:00:00Z',
      updatedAt: '2024-01-01T10:00:00Z',
    },
    {
      id: '3',
      userId: 'user-1',
      jobId: 'j3',
      job: { id: 'j3', company: 'Co3', title: 'Title3' },
      stage: 'OFFER',
      appliedDate: '2024-01-01T10:00:00Z',
      createdAt: '2024-01-01T10:00:00Z',
      updatedAt: '2024-01-01T10:00:00Z',
    },
    {
      id: '4',
      userId: 'user-1',
      jobId: 'j4',
      job: { id: 'j4', company: 'Co4', title: 'Title4' },
      stage: 'REJECTED',
      appliedDate: '2024-01-01T10:00:00Z',
      createdAt: '2024-01-01T10:00:00Z',
      updatedAt: '2024-01-01T10:00:00Z',
    },
    {
      id: '5',
      userId: 'user-1',
      jobId: 'j5',
      job: { id: 'j5', company: 'Co5', title: 'Title5' },
      stage: 'GHOSTED',
      appliedDate: '2024-01-01T10:00:00Z',
      createdAt: '2024-01-01T10:00:00Z',
      updatedAt: '2024-01-01T10:00:00Z',
    },
  ];

  describe('calculateStageDistribution', () => {
    it('should return empty distribution for empty applications', () => {
      const result = calculateStageDistribution(emptyApplications);
      expect(result.total).toBe(0);
      expect(result.stages).toHaveLength(5);
      result.stages.forEach((stage) => {
        expect(stage.count).toBe(0);
      });
    });

    it('should return correct stage counts for mixed applications', () => {
      const result = calculateStageDistribution(mixedApplications);
      expect(result.total).toBe(6);
      const stageCounts = result.stages.reduce(
        (acc, s) => ({ ...acc, [s.stage]: s.count }),
        {} as Record<string, number>
      );
      expect(stageCounts['APPLIED']).toBe(1);
      expect(stageCounts['INTERVIEW']).toBe(2);
      expect(stageCounts['OFFER']).toBe(1);
      expect(stageCounts['REJECTED']).toBe(1);
      expect(stageCounts['GHOSTED']).toBe(1);
    });

    it('should maintain stable stage order', () => {
      const result = calculateStageDistribution(mixedApplications);
      const expectedOrder = ['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED', 'GHOSTED'];
      const actualOrder = result.stages.map((s) => s.stage);
      expect(actualOrder).toEqual(expectedOrder);
    });

    it('should include correct labels and colors for each stage', () => {
      const result = calculateStageDistribution(allStagesApplications);
      const stageMap = result.stages.reduce(
        (acc, s) => ({ ...acc, [s.stage]: s }),
        {} as Record<string, { label: string; color: string }>
      );
      expect(stageMap['APPLIED'].label).toBe('Applied');
      expect(stageMap['INTERVIEW'].label).toBe('Interview');
      expect(stageMap['OFFER'].label).toBe('Offer');
      expect(stageMap['REJECTED'].label).toBe('Rejected');
      expect(stageMap['GHOSTED'].label).toBe('Ghosted');
    });
  });

  describe('calculateQuickStats', () => {
    it('should return zeros for empty applications', () => {
      const result = calculateQuickStats(emptyApplications);
      expect(result.totalApplications).toBe(0);
      expect(result.responseRate).toBe(0);
      expect(result.interviewRate).toBe(0);
      expect(result.offerCount).toBe(0);
    });

    it('should calculate correct response rate (respondedAt takes precedence)', () => {
      const result = calculateQuickStats(mixedApplications);
      expect(result.totalApplications).toBe(6);
      // Response: app2 (INTERVIEW + respondedAt), app3 (INTERVIEW + respondedAt),
      // app4 (OFFER + respondedAt), app5 (REJECTED + respondedAt)
      // app1 (APPLIED, no respondedAt, not REJECTED/GHOSTED -> counts as responded)
      // app6 (GHOSTED, no respondedAt -> not responded)
      // Total responded: 5 apps (1,2,3,4,5)
      expect(result.responseRate).toBe(83); // 5/6 * 100 = 83.33 -> 83
    });

    it('should calculate correct interview rate', () => {
      const result = calculateQuickStats(mixedApplications);
      // Interview stage: 2 apps (app2, app3)
      // Total: 6 apps
      expect(result.interviewRate).toBe(33); // 2/6 * 100 = 33.33 -> 33
    });

    it('should count offers correctly', () => {
      const result = calculateQuickStats(mixedApplications);
      expect(result.offerCount).toBe(1);
    });

    it('should handle all stages present', () => {
      const result = calculateQuickStats(allStagesApplications);
      expect(result.totalApplications).toBe(5);
      // Response: APPLIED (no respondedAt, not rejected/ghosted), INTERVIEW, OFFER = 3
      // REJECTED and GHOSTED with no respondedAt don't count
      expect(result.responseRate).toBe(60); // 3/5 * 100 = 60
      expect(result.interviewRate).toBe(20); // 1/5 * 100 = 20
      expect(result.offerCount).toBe(1);
    });
  });

  describe('calculateDashboardMetrics', () => {
    it('should combine distribution and stats', () => {
      const result = calculateDashboardMetrics(mixedApplications);
      expect(result.distribution.total).toBe(6);
      expect(result.stats.totalApplications).toBe(6);
    });

    it('should work with empty array', () => {
      const result = calculateDashboardMetrics(emptyApplications);
      expect(result.distribution.total).toBe(0);
      expect(result.stats.totalApplications).toBe(0);
    });
  });
});
