import { Box, Card, CardContent, Typography, Stack } from '@mui/material';
import type { StageSummary } from '@/features/dashboard/types';

interface ApplicationOverviewProps {
  stageSummaries: StageSummary[];
  isLoading?: boolean;
}

const STAGE_COLORS: Record<string, string> = {
  APPLIED: '#2196f3',
  INTERVIEW: '#ff9800',
  OFFER: '#4caf50',
  REJECTED: '#f44336',
  GHOSTED: '#9e9e9e',
};

export function ApplicationOverview({ stageSummaries, isLoading }: ApplicationOverviewProps) {
  const total = stageSummaries.reduce((sum, s) => sum + s.count, 0);
  const hasData = total > 0;

  if (isLoading) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Application Overview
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
          Application Overview
        </Typography>

        {!hasData ? (
          <Box sx={{ py: 4, textAlign: 'center' }}>
            <Typography color="text.secondary">
              No applications yet. Start tracking your job search to see your progress here.
            </Typography>
          </Box>
        ) : (
          <>
            {/* Stage counts */}
            <Stack direction="row" spacing={3} sx={{ mb: 3, flexWrap: 'wrap', gap: 2 }}>
              {stageSummaries.map((stage) => (
                <Box key={stage.stage} sx={{ textAlign: 'center', minWidth: 80 }}>
                  <Typography
                    variant="h4"
                    fontWeight="bold"
                    sx={{ color: STAGE_COLORS[stage.stage] || '#666' }}
                  >
                    {stage.count}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {stage.label}
                  </Typography>
                </Box>
              ))}
            </Stack>

            {/* Horizontal bar visualization */}
            <Box
              sx={{
                display: 'flex',
                height: 24,
                borderRadius: 1,
                overflow: 'hidden',
                bgcolor: 'grey.100',
              }}
            >
              {stageSummaries.map((stage) => {
                const width = total > 0 ? (stage.count / total) * 100 : 0;
                if (width === 0) return null;
                return (
                  <Box
                    key={stage.stage}
                    sx={{
                      width: `${width}%`,
                      bgcolor: STAGE_COLORS[stage.stage] || '#666',
                      minWidth: width > 0 ? 4 : 0,
                    }}
                    title={`${stage.label}: ${stage.count}`}
                  />
                );
              })}
            </Box>

            {/* Legend */}
            <Stack direction="row" spacing={2} sx={{ mt: 2, flexWrap: 'wrap', gap: 1 }}>
              {stageSummaries.map((stage) => (
                <Box key={stage.stage} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      bgcolor: STAGE_COLORS[stage.stage] || '#666',
                    }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {stage.label}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </>
        )}
      </CardContent>
    </Card>
  );
}
