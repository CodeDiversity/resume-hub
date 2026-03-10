import { Box, Card, CardContent, Typography } from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import EventIcon from '@mui/icons-material/Event';
import type { QuickStats as QuickStatsType } from '@/features/dashboard/types';

interface QuickStatsProps {
  stats: QuickStatsType;
  isLoading?: boolean;
}

export function QuickStats({ stats, isLoading }: QuickStatsProps) {
  const statCards = [
    {
      title: 'Total Applications',
      value: stats.totalApplications,
      icon: <WorkIcon />,
      color: '#2196f3',
    },
    {
      title: 'Response Rate',
      value: `${stats.responseRate}%`,
      icon: <TrendingUpIcon />,
      color: '#9c27b0',
    },
    {
      title: 'Interview Rate',
      value: `${stats.interviewRate}%`,
      icon: <EventIcon />,
      color: '#ff9800',
    },
  ];

  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(1, 1fr)', sm: 'repeat(3, 1fr)' },
          gap: 2,
        }}
      >
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent>
              <Typography color="text.secondary">Loading...</Typography>
            </CardContent>
          </Card>
        ))}
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(1, 1fr)', sm: 'repeat(3, 1fr)' },
        gap: 2,
      }}
    >
      {statCards.map((stat) => (
        <Card
          key={stat.title}
          sx={{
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
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                  {stat.title}
                </Typography>
                <Typography variant="h5" fontWeight="bold">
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
