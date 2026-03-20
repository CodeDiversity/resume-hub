import { Chip } from '@mui/material';
import type { ConfidenceLevel } from '@/features/jobs/services/jobImport';

interface ConfidenceBadgeProps {
  confidence: ConfidenceLevel;
}

const confidenceConfig = {
  HIGH: { color: 'success' as const, label: 'High' },
  MEDIUM: { color: 'warning' as const, label: 'Medium' },
  LOW: { color: 'error' as const, label: 'Low' },
};

export function ConfidenceBadge({ confidence }: ConfidenceBadgeProps) {
  const config = confidenceConfig[confidence];
  return (
    <Chip
      label={config.label}
      color={config.color}
      size="small"
      variant="outlined"
    />
  );
}
