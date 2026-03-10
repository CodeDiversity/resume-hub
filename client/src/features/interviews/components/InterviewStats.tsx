import { Box, Card, CardContent, Typography } from '@mui/material';
import PhoneIcon from '@mui/icons-material/Phone';
import EventIcon from '@mui/icons-material/Event';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import type { Interview } from '@/features/interviews/types';

interface InterviewStatsProps {
  interviews: Interview[];
}

export function InterviewStats({ interviews }: InterviewStatsProps) {
  const totalInterviews = interviews.length;

  // Count by outcome
  const pendingCount = interviews.filter((i) => i.outcome === 'PENDING').length;
  const passedCount = interviews.filter((i) => i.outcome === 'PASSED').length;
  const failedCount = interviews.filter((i) => i.outcome === 'FAILED').length;
  const withdrawnCount = interviews.filter((i) => i.outcome === 'WITHDRAWN').length;

  // Conversion rate: passed / (passed + failed + withdrawn) - excludes PENDING
  const completedCount = passedCount + failedCount + withdrawnCount;
  const conversionRate = completedCount > 0 ? Math.round((passedCount / completedCount) * 100) : null;

  const stats = [
    {
      title: 'Total Interviews',
      value: totalInterviews,
      icon: <PhoneIcon />,
      color: '#2196f3',
    },
    {
      title: 'Conversion Rate',
      value: conversionRate !== null ? `${conversionRate}%` : 'N/A',
      icon: <EventIcon />,
      color: '#9c27b0',
    },
    {
      title: 'Pending',
      value: pendingCount,
      icon: <HourglassEmptyIcon />,
      color: '#ffc107',
    },
    {
      title: 'Passed',
      value: passedCount,
      icon: <CheckCircleIcon />,
      color: '#4caf50',
    },
    {
      title: 'Failed',
      value: failedCount,
      icon: <CancelIcon />,
      color: '#f44336',
    },
    {
      title: 'Withdrawn',
      value: withdrawnCount,
      icon: <RemoveCircleIcon />,
      color: '#9e9e9e',
    },
  ];

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)', md: 'repeat(6, 1fr)' },
        gap: 2,
      }}
    >
      {stats.map((stat) => (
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
