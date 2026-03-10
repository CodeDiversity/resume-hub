import { Box, Typography } from '@mui/material';
import { ApplicationStats } from '@/features/applications/components/ApplicationStats';
import { InterviewStats } from '@/features/interviews/components/InterviewStats';
import { useGetApplicationsQuery } from '@/features/applications/applicationsApi';
import { useGetInterviewsQuery } from '@/features/interviews/interviewsApi';

export default function StatsPage() {
  const { data: applications = [], isLoading: applicationsLoading } = useGetApplicationsQuery();
  const { data: interviews = [], isLoading: interviewsLoading } = useGetInterviewsQuery();

  const isLoading = applicationsLoading || interviewsLoading;

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
        Dashboard
      </Typography>

      <Typography variant="h6" sx={{ mb: 2 }}>
        Applications
      </Typography>
      {!isLoading && <ApplicationStats applications={applications} />}

      <Typography variant="h6" sx={{ mb: 2, mt: 4 }}>
        Interviews
      </Typography>
      {!isLoading && <InterviewStats interviews={interviews} />}
    </Box>
  );
}
