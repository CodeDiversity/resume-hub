import { useMemo } from 'react';
import dayjs from 'dayjs';
import type { Application } from '@/services/applications';
import type { Interview } from '@/features/interviews/types';
import type { UpcomingInterview } from '@/features/dashboard/types';

const MAX_UPCOMING_INTERVIEWS = 3;

/**
 * Filter interviews to only include future scheduled ones
 * Sorted by scheduled date ascending (soonest first), limited to 3
 */
export function filterUpcomingInterviews(
  applications: Application[],
  interviews: Interview[],
  referenceDate: Date = new Date()
): UpcomingInterview[] {
  // Create application lookup for company/role info
  const appLookup = new Map<string, Application>();
  applications.forEach((app) => {
    appLookup.set(app.id, app);
  });

  // Filter to only future interviews
  const upcoming = interviews.filter((interview) => {
    const scheduledDate = new Date(interview.scheduledDate);
    return scheduledDate.getTime() > referenceDate.getTime();
  });

  // Map to UpcomingInterview format with formatted date/time
  const mapped: UpcomingInterview[] = upcoming.map((interview) => {
    const app = appLookup.get(interview.applicationId);
    const scheduled = dayjs(interview.scheduledDate);

    return {
      id: interview.id,
      applicationId: interview.applicationId,
      company: app?.job.company || 'Unknown Company',
      role: app?.job.title || 'Unknown Role',
      type: interview.type,
      scheduledDate: interview.scheduledDate,
      formattedDate: scheduled.format('MMM D, YYYY'),
      formattedTime: scheduled.format('h:mm A'),
    };
  });

  // Sort by scheduled date ascending (soonest first)
  mapped.sort(
    (a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
  );

  // Limit to 3
  return mapped.slice(0, MAX_UPCOMING_INTERVIEWS);
}

/**
 * Hook for upcoming interviews
 * Returns only future scheduled interviews, sorted soonest first, limited to 3
 */
export function useUpcomingInterviews(
  applications: Application[],
  interviews: Interview[],
  referenceDate?: Date
) {
  const upcomingInterviews = useMemo(
    () => filterUpcomingInterviews(applications, interviews, referenceDate),
    [applications, interviews, referenceDate]
  );

  return {
    upcomingInterviews,
  };
}

// Export types for testing
export type { Application as ApplicationFixture, Interview as InterviewFixture };
