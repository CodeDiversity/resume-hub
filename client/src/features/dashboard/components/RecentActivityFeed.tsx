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
import WorkIcon from '@mui/icons-material/Work';
import EventIcon from '@mui/icons-material/Event';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import type { ActivityItem } from '@/features/dashboard/types';

dayjs.extend(relativeTime);

interface RecentActivityFeedProps {
  activityItems: ActivityItem[];
  isLoading?: boolean;
  onItemClick?: (applicationId: string) => void;
}

export function RecentActivityFeed({ activityItems, isLoading, onItemClick }: RecentActivityFeedProps) {
  const hasData = activityItems.length > 0;

  if (isLoading) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Recent Activity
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
        <Typography variant="h6" gutterBottom>
          Recent Activity
        </Typography>

        {!hasData ? (
          <Box sx={{ py: 4, textAlign: 'center' }}>
            <Typography color="text.secondary">
              No recent activity yet. Your application and interview updates will appear here.
            </Typography>
          </Box>
        ) : (
          <List disablePadding>
            {activityItems.map((item) => (
              <ListItemButton
                key={item.id}
                onClick={() => onItemClick?.(item.applicationId)}
                sx={{
                  borderRadius: 1,
                  mb: 1,
                  '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  {item.type === 'application' ? (
                    <WorkIcon color="primary" fontSize="small" />
                  ) : (
                    <EventIcon color="secondary" fontSize="small" />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" fontWeight="medium">
                        {item.title}
                      </Typography>
                      <Chip
                        label={item.type === 'application' ? 'Application' : 'Interview'}
                        size="small"
                        sx={{ height: 20, fontSize: '0.7rem' }}
                        color={item.type === 'application' ? 'primary' : 'secondary'}
                      />
                    </Box>
                  }
                  secondary={
                    <Typography variant="caption" color="text.secondary">
                      {item.subtitle} • {dayjs(item.timestamp).fromNow()}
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
