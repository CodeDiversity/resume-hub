import { useMemo } from 'react';
import type { Application } from '@/services/applications';
import type {
  StageDistribution,
  StageSummary,
  QuickStats,
  DashboardMetrics,
  ApplicationStage,
} from '@/features/dashboard/types';

const STAGE_CONFIG: Record<ApplicationStage, { label: string; color: string }> = {
  APPLIED: { label: 'Applied', color: '#2196f3' },
  INTERVIEW: { label: 'Interview', color: '#ff9800' },
  OFFER: { label: 'Offer', color: '#4caf50' },
  REJECTED: { label: 'Rejected', color: '#f44336' },
  GHOSTED: { label: 'Ghosted', color: '#9e9e9e' },
};

const STAGE_ORDER: ApplicationStage[] = ['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED', 'GHOSTED'];

/**
 * Calculate stage distribution from applications
 * Returns chart-ready distribution data with stable ordering
 */
export function calculateStageDistribution(applications: Application[]): StageDistribution {
  const counts: Record<ApplicationStage, number> = {
    APPLIED: 0,
    INTERVIEW: 0,
    OFFER: 0,
    REJECTED: 0,
    GHOSTED: 0,
  };

  // Count applications per stage
  applications.forEach((app) => {
    counts[app.stage]++;
  });

  // Build stage summaries with stable ordering
  const stages: StageSummary[] = STAGE_ORDER.map((stage) => ({
    stage,
    count: counts[stage],
    label: STAGE_CONFIG[stage].label,
    color: STAGE_CONFIG[stage].color,
  }));

  return {
    stages,
    total: applications.length,
  };
}

/**
 * Calculate quick stats from applications
 * Uses respondedAt for historical tracking with backward-compatible stage fallback
 */
export function calculateQuickStats(applications: Application[]): QuickStats {
  const totalApplications = applications.length;

  if (totalApplications === 0) {
    return {
      totalApplications: 0,
      responseRate: 0,
      interviewRate: 0,
      offerCount: 0,
    };
  }

  // Response rate: applications that ever received a response
  // - If respondedAt is set, count as responded (tracks historical responses)
  // - If respondedAt is NOT set, use stage-based check (backward compatibility)
  // This ensures response rate never decreases: once responded, always counts
  const respondedCount = applications.filter((a) => {
    // Explicit historical tracking: if ever responded, always count
    if (a.respondedAt) return true;
    // Backward compatibility: if no respondedAt yet, use stage check
    return a.stage !== 'REJECTED' && a.stage !== 'GHOSTED';
  }).length;

  const responseRate = Math.round((respondedCount / totalApplications) * 100);

  // Interview rate: percentage of applications in Interview stage
  const interviewCount = applications.filter((a) => a.stage === 'INTERVIEW').length;
  const interviewRate = Math.round((interviewCount / totalApplications) * 100);

  // Offer count
  const offerCount = applications.filter((a) => a.stage === 'OFFER').length;

  return {
    totalApplications,
    responseRate,
    interviewRate,
    offerCount,
  };
}

/**
 * Calculate complete dashboard metrics from applications
 */
export function calculateDashboardMetrics(applications: Application[]): DashboardMetrics {
  const distribution = calculateStageDistribution(applications);
  const stats = calculateQuickStats(applications);

  return {
    distribution,
    stats,
  };
}

/**
 * Hook for dashboard metrics - aggregates stage counts and quick stats
 * Reuses existing response-rate semantics from ApplicationStats
 */
export function useDashboardMetrics(applications: Application[]) {
  const metrics = useMemo(() => calculateDashboardMetrics(applications), [applications]);

  return {
    ...metrics,
    // Convenience accessors
    stageCounts: metrics.distribution.stages,
    totalApplications: metrics.stats.totalApplications,
    responseRate: metrics.stats.responseRate,
    interviewRate: metrics.stats.interviewRate,
    offerCount: metrics.stats.offerCount,
  };
}

// Export types for testing
export type { Application as ApplicationFixture };
