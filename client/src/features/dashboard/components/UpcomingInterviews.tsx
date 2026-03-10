import {
  Box,
  Card,
  CardContent,
  Typography,
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Chip,
} from '@mui/material';
import EventIcon from '@mui/icons-material/Event';
import type { UpcomingInterview } from '@/features/dashboard/types';

interface UpcomingInterviewsProps {
  upcomingInterviews: UpcomingInterview[];
  isLoading?: boolean;
  onItemClick?: (applicationId: string) => void;
}

const INTERVIEW_TYPE_COLORS: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  PHONE: 'primary',
  VIDEO: 'info',
  ONSITE: 'warning',
  TECHNICAL: 'error',
  BEHAVIORAL: 'success',
  PANEL: 'secondary',
};

export function UpcomingInterviews({ upcomingInterviews, isLoading, onItemClick }: UpcomingInterviewsProps) {
  const hasData = upcomingInterviews.length > 0;

  if (isLoading) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Upcoming Interviews
          </Typography>
          <Box sx={{ py: 4, textAlign: 'center' }}>
            <Typography color="text.secondary">Loading...</Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <EventIcon color="primary" />
          <Typography variant="h6">Upcoming Interviews</Typography>
        </Box>

        {!hasData ? (
          <Box sx={{ py: 4, textAlign: 'center' }}>
            <Typography color="text.secondary">
              No upcoming interviews scheduled. Interview invitations will appear here.
            </Typography>
          </Box>
        ) : (
          <List disablePadding>
            {upcomingInterviews.map((interview) => (
              <ListItemButton
                key={interview.id}
                onClick={() => onItemClick?.(interview.applicationId)}
                sx={{
                  borderRadius: 1,
                  mb: 1,
                  border: '1px solid',
                  borderColor: 'divider',
                  '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  <EventIcon color="action" fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography variant="body2" fontWeight="medium">
                        {interview.company}
                      </Typography>
                      <Chip
                        label={interview.interviewType}
                        size="small"
                        color={INTERVIEW_TYPE_COLORS[interview.interviewType] || 'default'}
                        sx={{ height: 20, fontSize: '0.7rem' }}
                      />
                    </Box>
                  }
                  secondary={
                    <Typography variant="caption" color="text.secondary">
                      {interview.role} • {interview.formattedDate} at {interview.formattedTime}
                    </Typography>
                  }
                />
              </ListItemButton>
            ))}
          </List>
        )}
      </CardContent>
    </Card>
  );
}
