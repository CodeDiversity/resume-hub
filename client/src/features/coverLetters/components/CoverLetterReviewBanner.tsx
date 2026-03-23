import React from 'react';
import { Alert, AlertTitle, Box, Button, Chip, Stack, Typography } from '@mui/material';
import {
  AutoFixHigh as AiIcon,
  Check as AcceptIcon,
  Edit as EditIcon,
  Delete as DiscardIcon,
} from '@mui/icons-material';

export interface CoverLetterReviewBannerProps {
  confidence: 'high' | 'medium' | 'low';
  onAcceptAll: () => void;
  onEdit: () => void;
  onDiscard: () => void;
}

const CONFIDENCE_COLORS = {
  high: 'success' as const,
  medium: 'warning' as const,
  low: 'error' as const,
};

const CONFIDENCE_LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export const CoverLetterReviewBanner: React.FC<CoverLetterReviewBannerProps> = ({
  confidence,
  onAcceptAll,
  onEdit,
  onDiscard,
}) => {
  return (
    <Alert
      severity="info"
      icon={<AiIcon color="primary" />}
      action={
        <Stack direction="row" spacing={1} alignItems="center">
          <Chip
            label={`Confidence: ${CONFIDENCE_LABELS[confidence]}`}
            color={CONFIDENCE_COLORS[confidence]}
            size="small"
          />
          <Button
            size="small"
            variant="contained"
            color="primary"
            startIcon={<AcceptIcon />}
            onClick={onAcceptAll}
          >
            Accept All
          </Button>
          <Button
            size="small"
            variant="outlined"
            startIcon={<EditIcon />}
            onClick={onEdit}
          >
            Edit
          </Button>
          <Button
            size="small"
            variant="text"
            color="inherit"
            startIcon={<DiscardIcon />}
            onClick={onDiscard}
          >
            Discard
          </Button>
        </Stack>
      }
      sx={{ mb: 2 }}
    >
      <AlertTitle>Review Draft</AlertTitle>
      AI has generated a draft based on your template and job details. Review the highlighted blocks below.
    </Alert>
  );
};