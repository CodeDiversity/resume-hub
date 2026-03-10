import { Box, Card, CardContent, Typography } from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import EventIcon from '@mui/icons-material/Event';
import CelebrationIcon from '@mui/icons-material/Celebration';
import type { Application } from '@/services/applications';
import { calculateQuickStats } from '@/features/dashboard/hooks/useDashboardMetrics';

interface ApplicationStatsProps {
  applications: Application[];
}

const STAGE_COLORS = {
  APPLIED: '#2196f3',
  INTERVIEW: '#ff9800',
  OFFER: '#4caf50',
  REJECTED: '#f44336',
  GHOSTED: '#9e9e9e',
} as const;

export function ApplicationStats({ applications }: ApplicationStatsProps) {
  // Use shared calculation from dashboard metrics
  const quickStats = calculateQuickStats(applications);

  const statCards = [
    {
      title: 'Total Applications',
      value: quickStats.totalApplications,
      icon: <WorkIcon />,
      color: '#2196f3',
    },
    {
      title: 'Response Rate',
      value: `${quickStats.responseRate}%`,
      icon: <TrendingUpIcon />,
      color: '#9c27b0',
    },
    {
      title: 'Interviews',
      value: quickStats.interviewRate > 0 ? Math.round((quickStats.interviewRate / 100) * quickStats.totalApplications) : 0,
      icon: <EventIcon />,
      color: STAGE_COLORS.INTERVIEW,
    },
    {
      title: 'Offers',
      value: quickStats.offerCount,
      icon: <CelebrationIcon />,
      color: STAGE_COLORS.OFFER,
    },
  ];

  return (
    <Box
      sx={{
        mb: 3,
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
        gap: 2,
      }}
    >
      {statCards.map((stat) => (
        <Card
          key={stat.title}
          sx={{
            height: '100%',
            bgcolor: 'background.paper',
            borderLeft: `4px solid ${stat.color}`,
          }}
        >
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 0.5 }}
                >
                  {stat.title}
                </Typography>
                <Typography variant="h5" component="div" fontWeight="bold">
                  {stat.value}
                </Typography>
              </Box>
              <Box sx={{ color: stat.color }}>{stat.icon}</Box>
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}
