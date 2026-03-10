import type { InterviewType, InterviewOutcome } from '@/features/interviews/types';

// Application stages matching the backend enum
export type ApplicationStage = 'APPLIED' | 'INTERVIEW' | 'OFFER' | 'REJECTED' | 'GHOSTED';

// Stage summary row for application overview
export interface StageSummary {
  stage: ApplicationStage;
  count: number;
  label: string;
  color: string;
}

// Quick stat values for dashboard
export interface QuickStats {
  totalApplications: number;
  responseRate: number;
  interviewRate: number;
  offerCount: number;
}

// Chart-ready distribution data
export interface StageDistribution {
  stages: StageSummary[];
  total: number;
}

// Activity item types for recent activity feed
export type ActivityItemType = 'application' | 'interview';

export interface ActivityItem {
  id: string;
  type: ActivityItemType;
  timestamp: string;
  title: string;
  subtitle: string;
  applicationId: string;
}

// Upcoming interview card model
export interface UpcomingInterview {
  id: string;
  applicationId: string;
  company: string;
  role: string;
  type: InterviewType;
  scheduledDate: string;
  formattedDate: string;
  formattedTime: string;
}

// Dashboard metrics aggregation result
export interface DashboardMetrics {
  distribution: StageDistribution;
  stats: QuickStats;
}

// Input fixtures mirroring existing Application and Interview shapes
export interface ApplicationFixture {
  id: string;
  jobId: string;
  job: {
    id: string;
    company: string;
    title: string;
  };
  stage: ApplicationStage;
  respondedAt?: string;
  appliedDate: string;
  updatedAt: string;
}

export interface InterviewFixture {
  id: string;
  applicationId: string;
  roundNumber: number;
  type: InterviewType;
  interviewer: string;
  scheduledDate: string;
  outcome: InterviewOutcome | null;
  createdAt: string;
  updatedAt: string;
}
