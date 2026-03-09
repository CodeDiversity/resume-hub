import { Box } from '@mui/material';

const STAGE_COLORS: Record<string, string> = {
  APPLIED: '#E3F2FD',
  INTERVIEW: '#FFF3E0',
  OFFER: '#E8F5E9',
  REJECTED: '#FFEBEE',
  GHOSTED: '#F5F5F5',
};

export interface StageIndicatorProps {
  stage: string;
}

export function StageIndicator({ stage }: StageIndicatorProps) {
  return (
    <Box
      sx={{
        width: 4,
        bgcolor: STAGE_COLORS[stage] || '#F5F5F5',
        borderRadius: 1,
        mr: 1,
      }}
    />
  );
}
