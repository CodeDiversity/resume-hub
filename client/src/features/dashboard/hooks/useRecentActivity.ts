import { useMemo } from 'react';
import type { Application } from '@/services/applications';
import type { Interview } from '@/features/interviews/types';
import type { ActivityItem, ActivityItemType } from '@/features/dashboard/types';

const MAX_ACTIVITY_ITEMS = 10;

/**
 * Merge applications and interviews into a single activity feed
 * Sorted by timestamp descending (most recent first), limited to 10 items
 */
export function mergeActivityItems(
  applications: Application[],
  interviews: Interview[]
): ActivityItem[] {
  const activityItems: ActivityItem[] = [];

  // Create application lookup for company/role info
  const appLookup = new Map<string, Application>();
  applications.forEach((app) => {
    appLookup.set(app.id, app);
  });

  // Add application items
  applications.forEach((app) => {
    // Use updatedAt for sorting (more relevant than appliedDate for activity)
    const timestamp = app.updatedAt || app.appliedDate;
    const stageLabel = getStageLabel(app.stage);

    activityItems.push({
      id: `app-${app.id}`,
      type: 'application' as ActivityItemType,
      timestamp,
      title: `${app.job.company}`,
      subtitle: `${app.job.title} - ${stageLabel}`,
      applicationId: app.id,
    });
  });

  // Add interview items
  interviews.forEach((interview) => {
    const app = appLookup.get(interview.applicationId);
    const companyName = app?.job.company || 'Unknown';
    const roleTitle = app?.job.title || 'Unknown';

    activityItems.push({
      id: `int-${interview.id}`,
      type: 'interview' as ActivityItemType,
      timestamp: interview.updatedAt,
      title: companyName,
      subtitle: `${roleTitle} - ${interview.type} Interview - ${formatInterviewOutcome(interview.outcome)}`,
      applicationId: interview.applicationId,
    });
  });

  // Sort by timestamp descending (reverse-chronological)
  activityItems.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  // Limit to 10 items
  return activityItems.slice(0, MAX_ACTIVITY_ITEMS);
}

/**
 * Helper to get human-readable stage label
 */
function getStageLabel(stage: Application['stage']): string {
  const labels: Record<Application['stage'], string> = {
    APPLIED: 'Applied',
    INTERVIEW: 'Interview',
    OFFER: 'Offer Received',
    REJECTED: 'Rejected',
    GHOSTED: 'Ghosted',
  };
  return labels[stage];
}

/**
 * Helper to format interview outcome
 */
function formatInterviewOutcome(
  outcome: Interview['outcome']
): string {
  if (!outcome || outcome === 'PENDING') {
    return 'Pending';
  }
  const labels: Record<NonNullable<Interview['outcome']>, string> = {
    PENDING: 'Pending',
    PASSED: 'Passed',
    FAILED: 'Failed',
    WITHDRAWN: 'Withdrawn',
  };
  return labels[outcome];
}

/**
 * Hook for recent activity feed
 * Merges applications and interviews into a reverse-chronological feed
 */
export function useRecentActivity(applications: Application[], interviews: Interview[]) {
  const activityItems = useMemo(
    () => mergeActivityItems(applications, interviews),
    [applications, interviews]
  );

  return {
    activityItems,
  };
}

// Export types for testing
export type { Application as ApplicationFixture, Interview as InterviewFixture };
