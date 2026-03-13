import { describe, it, expect } from 'vitest';
import { filterUpcomingInterviews } from '@/features/dashboard/hooks/useUpcomingInterviews';
import type { Application as ApplicationFixture } from '@/services/applications';
import type { Interview as InterviewFixture } from '@/features/interviews/types';

describe('useUpcomingInterviews', () => {
  // Reference date for testing - using a fixed date to make tests deterministic
  const referenceDate = new Date('2024-01-20T12:00:00Z');

  // Test fixtures
  const baseApplications: ApplicationFixture[] = [
    {
      id: 'app-1',
      userId: 'user-1',
      jobId: 'j1',
      job: { id: 'j1', company: 'Google', title: 'Software Engineer' },
      stage: 'INTERVIEW',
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
      updatedAt: '2024-01-10T10:00:00Z',
    },
    {
      id: 'app-3',
      userId: 'user-1',
      jobId: 'j3',
      job: { id: 'j3', company: 'Amazon', title: 'Backend Engineer' },
      stage: 'INTERVIEW',
      appliedDate: '2024-01-05T10:00:00Z',
      createdAt: '2024-01-05T10:00:00Z',
      updatedAt: '2024-01-05T10:00:00Z',
    },
  ];

  const baseInterviews: InterviewFixture[] = [
    {
      id: 'int-1',
      applicationId: 'app-1',
      roundNumber: 1,
      type: 'PHONE',
      interviewer: 'John Doe',
      scheduledDate: '2024-01-25T10:00:00Z', // Future
      outcome: 'PENDING',
      createdAt: '2024-01-18T10:00:00Z',
      updatedAt: '2024-01-18T10:00:00Z',
    },
    {
      id: 'int-2',
      applicationId: 'app-2',
      roundNumber: 1,
      type: 'VIDEO',
      interviewer: 'Jane Smith',
      scheduledDate: '2024-01-22T14:00:00Z', // Future (soon)
      outcome: 'PENDING',
      createdAt: '2024-01-19T10:00:00Z',
      updatedAt: '2024-01-19T10:00:00Z',
    },
    {
      id: 'int-3',
      applicationId: 'app-3',
      roundNumber: 1,
      type: 'ONSITE',
      interviewer: 'Bob Wilson',
      scheduledDate: '2024-01-15T10:00:00Z', // Past (before reference)
      outcome: 'PASSED',
      createdAt: '2024-01-10T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
    },
  ];

  describe('filterUpcomingInterviews', () => {
    it('should return empty array for empty inputs', () => {
      const result = filterUpcomingInterviews([], [], referenceDate);
      expect(result).toHaveLength(0);
    });

    it('should filter to only future interviews', () => {
      const result = filterUpcomingInterviews(baseApplications, baseInterviews, referenceDate);
      // int-3 (2024-01-15) is in the past relative to reference date (2024-01-20)
      expect(result).toHaveLength(2);
      result.forEach((interview) => {
        expect(new Date(interview.scheduledDate).getTime()).toBeGreaterThan(referenceDate.getTime());
      });
    });

    it('should sort by scheduled date ascending (soonest first)', () => {
      const result = filterUpcomingInterviews(baseApplications, baseInterviews, referenceDate);
      expect(result).toHaveLength(2);
      // int-2 (2024-01-22) should come before int-1 (2024-01-25)
      expect(new Date(result[0].scheduledDate).getTime()).toBeLessThanOrEqual(
        new Date(result[1].scheduledDate).getTime()
      );
    });

    it('should limit to 3 interviews', () => {
      const manyApps: ApplicationFixture[] = Array.from({ length: 10 }, (_, i) => ({
        id: `app-${i}`,
        userId: 'user-1',
        jobId: `j${i}`,
        job: { id: `j${i}`, company: `Company ${i}`, title: `Title ${i}` },
        stage: 'INTERVIEW' as const,
        appliedDate: '2024-01-01T10:00:00Z',
        createdAt: '2024-01-01T10:00:00Z',
        updatedAt: '2024-01-01T10:00:00Z',
      }));

      const manyInterviews: InterviewFixture[] = Array.from({ length: 10 }, (_, i) => ({
        id: `int-${i}`,
        applicationId: `app-${i}`,
        roundNumber: 1,
        type: 'PHONE' as const,
        interviewer: `Interviewer ${i}`,
        scheduledDate: `2024-02-${String(i + 1).padStart(2, '0')}T10:00:00Z`, // Future dates
        outcome: 'PENDING' as const,
        createdAt: '2024-01-01T10:00:00Z',
        updatedAt: '2024-01-01T10:00:00Z',
      }));

      const result = filterUpcomingInterviews(manyApps, manyInterviews, referenceDate);
      expect(result).toHaveLength(3);
    });

    it('should include company and role information', () => {
      const result = filterUpcomingInterviews(baseApplications, baseInterviews, referenceDate);
      expect(result[0].company).toBeDefined();
      expect(result[0].role).toBeDefined();
    });

    it('should include interview type and formatted date/time', () => {
      const result = filterUpcomingInterviews(baseApplications, baseInterviews, referenceDate);
      expect(result[0].type).toBeDefined();
      expect(result[0].formattedDate).toBeDefined();
      expect(result[0].formattedTime).toBeDefined();
    });

    it('should handle no future interviews', () => {
      const pastInterviews: InterviewFixture[] = [
        {
          id: 'int-1',
          applicationId: 'app-1',
          roundNumber: 1,
          type: 'PHONE',
          interviewer: 'John',
          scheduledDate: '2024-01-10T10:00:00Z', // Past
          outcome: 'PENDING',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-10T10:00:00Z',
        },
      ];
      const result = filterUpcomingInterviews(baseApplications, pastInterviews, referenceDate);
      expect(result).toHaveLength(0);
    });
  });

  describe('useUpcomingInterviews (pure function)', () => {
    it('should return formatted upcoming interviews', () => {
      const upcomingInterviews = filterUpcomingInterviews(baseApplications, baseInterviews, referenceDate);
      expect(upcomingInterviews).toBeDefined();
      expect(Array.isArray(upcomingInterviews)).toBe(true);
    });

    it('should handle empty inputs gracefully', () => {
      const upcomingInterviews = filterUpcomingInterviews([], [], referenceDate);
      expect(upcomingInterviews).toHaveLength(0);
    });
  });
});
